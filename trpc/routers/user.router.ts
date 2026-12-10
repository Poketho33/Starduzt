import { z } from "zod";
import { protectedProcedure, createTRPCRouter, baseProcedure } from '@/trpc/init';

import { zodActivityTypes } from "@/lib/types/activities";
import { usernameSchema } from "@/lib/validation/username";

import { GetSettings, UpdateSettingsMovies, UpdateSettingsProfile } from "@/lib/user/settings";
import { GetUserProfile, GetUserProfileMovies } from "@/lib/user/profile";
import { SearchByUrl } from '@/lib/tmdb/search';
import { GetProfileMovie, RemoveStatusFromProfileMovie, SetStatusInProfileMovie } from "@/lib/user/profileMovie";
import { GetNameTaken } from "@/lib/user/name";
import { TRPCError } from "@trpc/server";
import { zodMovieSortingOrderTypes, zodMovieSortingSelectTypes } from "@/lib/types/movieSorting";
import { getMovieDetails } from "@/lib/tmdb/getMovie";
import { searchUserByName } from "@/lib/user/search";
import { getFeaturedUsers } from "@/lib/user/featured";
import { GetUser } from "@/lib/user/user";
import { Movie } from "@/lib/types/movie";

export const userRouter = createTRPCRouter({

  // Profile Movies (favorite, watchlist, seen etc.)
  setStatusInProfileMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        updateType: z.enum(zodActivityTypes),
        rating: z.int().min(1).max(10).optional(),
      }).refine(
        (v) => (v.updateType === "rating") === (v.rating !== undefined),
        { message: "rating is required for rating updates and not allowed otherwise", path: ["rating"] }
      )
    )
    .mutation(async ({ input, ctx }) => {
        // get movie title and img url
        const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.tmdbId)}`;

        const movie = await SearchByUrl({
          tmdbUrl: url,
        });

        return await SetStatusInProfileMovie({
          userId: ctx.user.id,
          movieTMDBId: input.tmdbId,
          movieTitle: movie.title,
          movieURL: movie.poster_path ?? null,
          updateType: input.updateType,
          rating: input.rating,
        });
    }),

  // Profile Movies (favorite, watchlist, seen etc.)
  getProfileMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
        return await GetProfileMovie({
          userId: ctx.user.id,
          movieTMDBId: input.tmdbId,
        });
    }),

  removeStatusFromProfileMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        updateType: z.enum(zodActivityTypes),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await RemoveStatusFromProfileMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
        updateType: input.updateType,
      });
    }),

  

  // settings
  getSettings: protectedProcedure 
    .query(async ({ ctx }) => {
      try {
        return await GetSettings({
          userId: ctx.user.id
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
    }),

  updateSettingsProfile: protectedProcedure
    .input(
      z.object({
        username: usernameSchema,
        // maybe add optional tag?
        bio: z.string(),
        mood: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        return await UpdateSettingsProfile({
          userId: ctx.user.id,
          username: input.username,
          bio: input.bio,
          mood: input.mood,
        })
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
    }),    

  updateSettingsMovies: protectedProcedure
    .input(
      z.object({
        obsession: z.number().min(-1),
        personalSelection: z.array(z.tuple([
          z.number().min(0).max(4), // order
          z.number().min(-1),       // tmdbId
        ])).min(5).max(5, "Personal selection cannot exceed 5 items"),
      })
      .refine(
        (data) => {
          const orders = data.personalSelection.map(([order, _]) => order);
          return new Set(orders).size === orders.length;
        },
        { message: "Duplicate slot position found in selection." }
      ),
    )
    .mutation(async ({ input, ctx }) => {
      const deleteSelection: number[] = [];
      const fetchTargets: { order: number; tmdbId: number }[] = [];

      for (const [order, tmdbId] of input.personalSelection) {
        if (tmdbId === -1) {
          deleteSelection.push(order);
        } else {
          fetchTargets.push({ order, tmdbId });
        }
      }
      
      try {
        let movieData: Movie | null = null;
        if (input.obsession !== -1) {
          const movie = await getMovieDetails({ tmdbId: input.obsession });

          if (movie) {
            movieData = {
              tmdbId: movie.id,
              title: movie.title,
              imgURL: movie.poster_path ?? null,
            };
          }
        }

        const personalSelection = await Promise.all(
          fetchTargets.map(async ({ tmdbId, order }) => {
            const movie = await getMovieDetails({ tmdbId });

            return {
              order,
              movie: {
                tmdbId: movie.id,
                title: movie.title,
                imgURL: movie.poster_path ?? null,
              },
            };
          })
        );

        return await UpdateSettingsMovies({
          userId: ctx.user.id,
          obsession: movieData,
          deleteSelection: deleteSelection,
          personalSelection: personalSelection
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
    }),


  getNameTaken: protectedProcedure
    .input(
      z.object({
        username: usernameSchema,
      })
    )
    .query(async ({ input, ctx }) => {
      return await GetNameTaken({ username: input.username, userId: ctx.user.id });
    }),

  

  getUserProfile: baseProcedure
    .input(
      z.object({
        username: usernameSchema,
      })
    )
    .query(async ({ input }) => {
      try {
        return await GetUserProfile({ username: input.username });        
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
    }),

  getUserProfileMovies: baseProcedure
    .input(
      z.object({
        username: usernameSchema,
        page: z.int().positive(),
        select: z.array(z.enum(zodMovieSortingSelectTypes)).min(1, "Pick at least one")  
          .transform((arr) => [...new Set(arr)]), // drop duplicates
        order: z.enum(zodMovieSortingOrderTypes),
      })
    )
    .query(async ({ input }) => {
      try {
        return await GetUserProfileMovies({
          username: input.username,
          page: input.page,
          select: input.select,
          order: input.order,
        }); 
      } catch (error) {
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
    }),

  searchUserByName: baseProcedure 
    .input(
      z.object({
        username: usernameSchema,
      })
    )
    .query(async ({ input }) => {
      try {
        return await searchUserByName({
          username: input.username,
        }); 
      } catch (error) {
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
    }),


  getFeatured: baseProcedure.query(async () => {
      return getFeaturedUsers();
    }),

  getUser: protectedProcedure
    .query(async ({ ctx }) => {
      return await GetUser({ userId: ctx.user.id });
    }),

});