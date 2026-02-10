import { z } from "zod";
import { baseProcedure, createTRPCRouter } from '../init';
import { Vibrant } from "node-vibrant/node";
import Color from 'color';

import { SearchByUrl } from '@/lib/tmdb/search';

type TMDBVideo = {
    key: string;
    site: string;
    type: string;
};

export const tmdbRouter = createTRPCRouter({
    // Search
    searchMovieByName: baseProcedure
        .input(z.object({
            query: z.string().min(1, "Movie name is required")
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(input.query)}&include_adult=false`;

            const res = await SearchByUrl({
                tmdbUrl: url,
            });
            return res;
        }),

    // About
    searchMovieById: baseProcedure
            .input(z.object({
                query: z.int()
            }))
            .query(async ({ input }) => {
                const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.query)}`;
                const imagesUrl = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.query)}/images`
              
                const movie = await SearchByUrl({
                    tmdbUrl: url,
                });

                const images = await SearchByUrl({
                    tmdbUrl: imagesUrl,
                });

                let colors;

                if (movie.backdrop_path) {
                    try {
                        const imageUrl = `https://image.tmdb.org/t/p/original${movie.backdrop_path}`;
                        const imgRes = await fetch(imageUrl);
                        const arrayBuffer = await imgRes.arrayBuffer();
                        const buffer = Buffer.from(arrayBuffer);
                        const palette = await Vibrant.from(buffer).getPalette();
                        colors = {
                            vibrant: Color(palette.Vibrant?.hex || 'rgb(222, 184, 88)').desaturate(0.6).string(),
                            // darkVibrant: palette.DarkVibrant?.hex || null,
                            // lightVibrant: palette.LightVibrant?.hex || null,
                            // muted: palette.Muted?.hex || null,
                            darkMuted: Color(palette.DarkVibrant?.hex || 'rgb(123, 47, 11)').desaturate(0.6).string(),
                            // lightMuted: palette.LightMuted?.hex || null,
                        };
                    } catch {
                        colors = {
                            vibrant: 'rgb(221, 192, 120)',
                            darkMuted: 'rgb(77, 54, 43)',
                        };
                    }
                }else{
                    colors = {
                        vibrant: 'rgb(221, 192, 120)',
                        darkMuted: 'rgb(77, 54, 43)'
                    };
                }
                return {
                    ...movie,
                    logos: images.logos ?? [],
                    colors,
                };
            }),
    
    getMovieTrailer: baseProcedure
        .input(z.object({
            movieId: z.int(),
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/movie/${input.movieId}/videos`;

            const data = await SearchByUrl({
                tmdbUrl: url,
            });

            const trailer = data.results.find(
                (vid: TMDBVideo) => vid.type === "Trailer" && vid.site === "YouTube"
            );

            return {
                trailerKey: trailer ? trailer.key : null,
            };
        }),

    getMovieCollection: baseProcedure
        .input(z.object({
            collectionId: z.number().int(),
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/collection/${input.collectionId}`;

            const res = await SearchByUrl({
                tmdbUrl: url,
            });
            return res;
        }),

    // Crew
    searchCrew: baseProcedure
        .input(z.object({
            query: z.int()
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.query)}/credits`;

            const res = await SearchByUrl({
                tmdbUrl: url,
            });
            return res;
        }),

    // availability
    getAvailability: baseProcedure
        .input(z.object({
            query: z.int(),
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/movie/${input.query}/watch/providers`;

            const res = await SearchByUrl({
                tmdbUrl: url,
            });
            return res;
        }),
});