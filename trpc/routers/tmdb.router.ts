import { z } from "zod";
import { baseProcedure, createTRPCRouter } from '../init';

import { SearchByUrl } from '@/lib/tmdb/search';
import { getMovieDetails, getMovieCredits, getMovieLogo, getMovieVideos, getMovieCollection, getMovieAvailability } from '@/lib/tmdb/getMovie';
import { getMovieColors } from "@/lib/tmdb/getColors";
import { getTrending } from "@/lib/tmdb/getFeatured";
import { TRPCError } from "@trpc/server";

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

    getCollection: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return getMovieCollection({ collectionId: input.query })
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
            try {
                return await getMovieLogo({ tmdbId: input.query });
            } catch (error) {
                console.error("getLogo failed", input.query, error);
                return null;
            }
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
            query: z.int().positive(),
        }))
        .query(async ({ input }) => {
            return getMovieAvailability({ tmdbId: input.query })
        }),

    getTrending: baseProcedure.query(async () => {
        return getTrending();
    }),
});