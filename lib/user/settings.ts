import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";
import { auth } from '@/lib/auth/server';
import { revalidateTag } from "next/cache";

export async function UpdateSettings({
    userId,
    username,
    bio,
    mood,
    obsession,
}: {
    userId: string;
    username: string;
    bio: string;
    mood: string;
    obsession: {
        tmdbId: number,
        title: string,
        imgUrl: string | null,
    } | null;
}) {

    try {

        const conflict = await db.orm.public.UserProfile
            .where((p) => p.username.ilike(username))
            .where((p) => p.userId.neq(userId)) // users may choose to change their own username from userX to UserX
            .select("username")
            .first();

        if (conflict) {
            throw new TRPCError({
                code: "CONFLICT",
                message: "Username is already taken",
            });
        }

        let movie = null;

        if(obsession){
            movie = await db.orm.public.Movie.upsert({
                conflictOn: { tmdbId: obsession.tmdbId },
                update: { 
                    imgURL: obsession.imgUrl,
                    title: obsession.title,
                },
                create: {
                    tmdbId: obsession.tmdbId,
                    title: obsession.title,
                    imgURL: obsession.imgUrl
                }
            });
        }

        const { error } = await auth.updateUser({
            name: username,
        });

        if (error) throw error;

        const updated = await db.orm.public.UserProfile
            .where({ userId })
            .update({
                username,
                bio,
                mood,
                movieId: movie ? movie.id : null,
            })
        
        if (!updated) {
            throw new TRPCError({
                code: "NOT_FOUND",
                message: "User profile not found",
            });
        }

        revalidateTag(`profile-${username}`, { expire: 0 });

        return { success: true };
    } catch (error: unknown) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected server error",
        });
    }
}


export async function updatePersonalSelection({
    userId,
    deleteSelection,
    personalSelection,
}: {
    userId: string;
    deleteSelection?: number[] | null;
    personalSelection?: {
        order: number;
        movie: {
            tmdbId: number;
            title: string;
            imgURL?: string | null;
        };
    }[] | null;
}) {
    if (personalSelection && personalSelection.length > 5) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Personal selection cannot exceed 5 items.",
        });
    }

    try {
        return await db.transaction(async (tx) => {
            const profile = await tx.orm.public.UserProfile
                .where({ userId })
                .select("id")
                .first();

            if (!profile) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "User profile not found",
                });
            }

            // remove voided movies from personal selection
            if (deleteSelection && deleteSelection.length > 0) {
                await tx.orm.public.UserMovieSelection
                    .where({ userProfileId: profile.id })
                    .where((s) => s.order.in(deleteSelection))
                    .deleteAll();
            }

            if (!personalSelection || personalSelection.length === 0) {
                return { success: true };
            }

            // upsert movies (sequential: one connection per transaction anyway)
            const movieMap = new Map<number, string>();
            for (const item of personalSelection) {
                const movie = await tx.orm.public.Movie.upsert({
                    conflictOn: { tmdbId: item.movie.tmdbId },
                    update: {
                        title: item.movie.title,
                        imgURL: item.movie.imgURL,
                    },
                    create: {
                        tmdbId: item.movie.tmdbId,
                        title: item.movie.title,
                        imgURL: item.movie.imgURL,
                    },
                });
                movieMap.set(movie.tmdbId, movie.id);
            }

            // upsert user movie selections
            for (const item of personalSelection) {
                const movieId = movieMap.get(item.movie.tmdbId);
                if (!movieId) {
                    throw new Error(
                        `Failed to resolve database ID for tmdbId: ${item.movie.tmdbId}`
                    );
                }

                await tx.orm.public.UserMovieSelection.upsert({
                    conflictOn: { userProfileId: profile.id, order: item.order },
                    update: { movieId },
                    create: {
                        userProfileId: profile.id,
                        order: item.order,
                        movieId,
                    },
                });
            }

            return { success: true };
        });
    } catch (error: unknown) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected server error",
        });
    }
}


// prisma 8 makes includes nullable for some reason, this function should be removed when that is fixed
function hasMovie<T extends { movie: unknown }>(
  item: T
): item is T & { movie: NonNullable<T["movie"]> } {
  return item.movie != null;
}

export async function GetSettings({
    userId,
}: {
    userId: string;
}) {
    try {
        const profile = await db.orm.public.UserProfile
            .where((p) => p.userId.eq(userId))
            .select("id", "userId", "username", "image", "bio", "mood")
            .include("obsession", (o) =>
                o.select("tmdbId", "title", "imgURL")
            )
            .include("personalSelection", (ps) => 
                ps
                .orderBy((p) => p.order.asc())
                .select("order")
                .include("movie", (m) => 
                    m.select("tmdbId", "title", "imgURL")
                )
                .limit(5)
            )
            .first();

        if (!profile) {
            throw new TRPCError({
                code: "NOT_FOUND",
                message: "User not found",
            });
        }

        return { 
            success: true,
            userProfile: {
                ...profile,
                personalSelection: profile.personalSelection.filter(hasMovie),
            },
        };
    } catch (error: unknown) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected server error",
        });
    }
}