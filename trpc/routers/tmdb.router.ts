import { z } from "zod";
import { baseProcedure, createTRPCRouter } from '../init';
import { TRPCError } from "@trpc/server";
import { Vibrant } from "node-vibrant/node";
import Color from 'color';

export const tmdbRouter = createTRPCRouter({
    searchMovieByName: baseProcedure
            .input(z.object({
                query: z.string().min(1, "Movie name is required")
            }))
            .query(async ({ input }) => {
                console.log("Searching movie:", input.query);

                const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(input.query)}&include_adult=false`;

                try {
                    const accessToken = process.env.TMDB_ACCESS_TOKEN;
                    if (!accessToken) {
                        throw new Error("TMDB_ACCESS_TOKEN is not set in environment variables");
                    }

                    const res = await fetch(url, {
                        method: "GET",
                        headers: {
                            accept: "application/json",
                            Authorization: `Bearer ${accessToken}`,
                        },
                    });

                    if (!res.ok) {
                        throw new Error(`TMDb error: ${res.status} ${res.statusText}`);
                    }

                    return await res.json();
                } catch (error: any) {
                    throw new TRPCError({
                        code: "INTERNAL_SERVER_ERROR",
                        message: error.message || "Unexpected TMDb API error",
                    });
                }
            }),
    searchMovieById: baseProcedure
            .input(z.object({
                query: z.number().int()
            }))
            .query(async ({ input }) => {
                const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.query)}`;
                const imagesUrl = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.query)}/images`
              

                try {
                    const res = await fetch(url, {
                        method: "GET",
                        headers: {
                            accept: "application/json",
                            Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
                        },
                    });

                    const resImg = await fetch(imagesUrl, {
                        method: "GET",
                        headers: {
                            accept: "application/json",
                            Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
                        },
                    });

                    if (!res.ok || !resImg.ok) {
                        throw new Error(`TMDb error: ${res.status} ${res.statusText}`);
                    }

                    const movie = await res.json();
                    const images = await resImg.json();

                    movie.logos = images.logos ?? [];

                    // Only try color extraction if backdrop_path exists
                    if (movie.backdrop_path) {
                        const imageUrl = `https://image.tmdb.org/t/p/original${movie.backdrop_path}`;
                        const imgRes = await fetch(imageUrl);
                        const arrayBuffer = await imgRes.arrayBuffer();
                        const buffer = Buffer.from(arrayBuffer);

                        const palette = await Vibrant.from(buffer).getPalette();
                        movie.colors = {
                            vibrant: Color(palette.Vibrant?.hex || 'rgb(222, 184, 88)').desaturate(0.6).string(),
                            // darkVibrant: palette.DarkVibrant?.hex || null,
                            // lightVibrant: palette.LightVibrant?.hex || null,
                            // muted: palette.Muted?.hex || null,
                            darkMuted: Color(palette.DarkVibrant?.hex || 'rgb(123, 47, 11)').desaturate(0.6).string(),
                            // lightMuted: palette.LightMuted?.hex || null,
                        };
                    } else {
                        movie.colors = {
                            vibrant: 'rgb(221, 192, 120)',
                            darkMuted: 'rgb(77, 54, 43)'
                        };
                    }

                    return movie;
                } catch (error: any) {
                    throw new TRPCError({
                        code: "INTERNAL_SERVER_ERROR",
                        message: error.message || "Unexpected TMDb API error",
                    });
                }
            }),
    searchCrew: baseProcedure
        .input(z.object({
            query: z.number().int()
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.query)}/credits`;

            try {
                const res = await fetch(url, {
                    method: "GET",
                    headers: {
                        accept: "application/json",
                        Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
                    },
                });

                if (!res.ok) {
                    throw new Error(`TMDb error: ${res.status} ${res.statusText}`);
                }
                return await res.json();
            } catch (error: any) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: error.message || "Unexpected TMDb API error",
                });
            }
        }),
    
    getMovieTrailer: baseProcedure
        .input(z.object({
            movieId: z.number().int(),
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/movie/${input.movieId}/videos`;

            try {
                const res = await fetch(url, {
                    method: "GET",
                    headers: {
                        accept: "application/json",
                        Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
                    },
                });

                if (!res.ok) {
                    throw new Error(`TMDb error: ${res.status} ${res.statusText}`);
                }

                const data = await res.json();

                // Filter for trailers hosted on YouTube
                const trailer = data.results.find(
                    (vid: any) => vid.type === "Trailer" && vid.site === "YouTube"
                );

                return {
                    trailerKey: trailer ? trailer.key : null,
                };
            } catch (error: any) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: error.message || "Unexpected TMDb API error",
                });
            }
        }),

    getMovieCollection: baseProcedure
        .input(z.object({
            collectionId: z.number().int(),
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/collection/${input.collectionId}`;

            try {
                const res = await fetch(url, {
                    method: "GET",
                    headers: {
                        accept: "application/json",
                        Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
                    },
                });

                if (!res.ok) {
                    throw new Error(`TMDb error: ${res.status} ${res.statusText}`);
                }

                return await res.json();
            } catch (error: any) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: error.message || "Unexpected TMDb API error",
                });
            }
        }),
});