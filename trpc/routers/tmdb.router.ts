import { z } from "zod";
import { baseProcedure, createTRPCRouter } from '../init';
import { Vibrant } from "node-vibrant/node";
import Color from 'color';

import { SearchByUrl } from '@/lib/tmdb/search';
import { getMovieDetails, getMovieCredits, getMovieLogo, getMovieVideos } from '@/lib/tmdb/getMovie';
import { MovieByIdPartial, MovieLogo } from "@/lib/types/movie";
import { getMovieColors } from "@/lib/tmdb/getColors";

export const tmdbRouter = createTRPCRouter({
    // Search
    searchMovieByName: baseProcedure
        .input(z.object({
            query: z.string().min(1, "Movie name is required")
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(input.query)}&include_adult=false`;

            return await SearchByUrl({
                tmdbUrl: url,
            });
        }),

    // About
    // searchMovieById: baseProcedure
    //         .input(z.object({
    //             query: z.int().positive()
    //         }))
    //         .query(async ({ input }) => {
    //             // const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.query)}?include_adult=false&append_to_response=credits,images,videos`;
              
    //             const movieDetails = await getMovieDetails({ tmdbId: input.query })
    //             const movieCreditsPromise = await getMovieCredits({ tmdbId: input.query });

    //             let colors;

    //             if (movieDetails.backdrop_path) {
    //                 try {
    //                     const imageUrl = `https://image.tmdb.org/t/p/original${movie.backdrop_path}`;
    //                     const imgRes = await fetch(imageUrl);
    //                     const arrayBuffer = await imgRes.arrayBuffer();
    //                     const buffer = Buffer.from(arrayBuffer);
    //                     const palette = await Vibrant.from(buffer).getPalette();
    //                     colors = {
    //                         vibrant: Color(palette.Vibrant?.hex || 'rgb(222, 184, 88)').darken(0.2).desaturate(0.6).string(),
    //                         darkMuted: Color(palette.DarkMuted?.hex || 'rgb(123, 47, 11)').desaturate(0.4).string(),
    //                     };
    //                 } catch {
    //                     colors = {
    //                         vibrant: 'rgb(221, 192, 120)',
    //                         darkMuted: 'rgb(77, 54, 43)',
    //                     };
    //                 }
    //             }else{
    //                 colors = {
    //                     vibrant: 'rgb(221, 192, 120)',
    //                     darkMuted: 'rgb(77, 54, 43)'
    //                 };
    //             }
    //             return {
    //                 ...movieDetails,
    //                 ...movieCreditsPromise,
    //                 colors,
    //                 videos: movie.videos?.results ?? []
    //             };
    //         }),
            
    getMovieDetails: baseProcedure 
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            const movieDetails = await getMovieDetails({ tmdbId: input.query })
            const colors = await getMovieColors(movieDetails.backdrop_path);

            return {
                ...movieDetails,
                colors,
            };
        }),

    getMovieCollection: baseProcedure
        .input(z.object({
            collectionId: z.number().int().positive(),
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/collection/${input.collectionId}`;

            return await SearchByUrl({
                tmdbUrl: url,
            });
        }),

    // Crew
    getCredits: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return getMovieCredits({ tmdbId: input.query })
        }),

    getLogo: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return getMovieLogo({ tmdbId: input.query });
        }),

    getVideos: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return getMovieVideos({ tmdbId: input.query })
        }),

    // Availability
    getAvailability: baseProcedure
        .input(z.object({
            query: z.int(),
        }))
        .query(async ({ input }) => {
            const url = `https://api.themoviedb.org/3/movie/${input.query}/watch/providers`;

            return await SearchByUrl({
                tmdbUrl: url,
            });
        }),

    getTrending: baseProcedure
        .query(async () => {
            const url = "https://api.themoviedb.org/3/trending/movie/week?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc";

            const data = await SearchByUrl({
                tmdbUrl: url,
            });

            return {
                results: data.results.map((m: MovieByIdPartial) => ({
                    tmdbId: m.id,
                    imgURL: m.poster_path,
                    title: m.title,
                })),
            };
        }),
});