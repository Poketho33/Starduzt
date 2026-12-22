import { z } from "zod";
import { baseProcedure, createTRPCRouter } from '../init';

import { getMovieColors } from "@/lib/tmdb/getColors";
import { getTrending, getTrendingSeries } from "@/lib/tmdb/getFeatured";
import { runProcedure } from "@/lib/validation/trycatch";

import { getMovieDetails, getMovieCredits, getMovieLogo, getMovieVideos, getMovieCollection, getMovieAvailability, searchMovieByName } from '@/lib/tmdb/getMovie';
import { getSeriesAvailability, getSeriesCredits, getSeriesDetails, getSeriesLogo, getSeriesVideos, searchSeriesByName } from "@/lib/tmdb/getSeries";

export const tmdbRouter = createTRPCRouter({
    ///// Movies /////
    // Search
    searchMovieByName: baseProcedure
        .input(z.object({
            query: z.string().min(1, "Movie name is required")
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => searchMovieByName({ title: input.query }));
        }),
        
    // Get
    getMovieDetails: baseProcedure 
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return await runProcedure(async () => {
                const movieDetails = await getMovieDetails({ tmdbId: input.query })
                const colors = await getMovieColors(movieDetails.backdrop_path);
    
                return {
                    ...movieDetails,
                    colors,
                };
            });
        }),

    getCollection: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => getMovieCollection({ collectionId: input.query }));
        }),

    // Crew
    getCredits: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => getMovieCredits({ tmdbId: input.query }));
        }),

    getLogo: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => getMovieLogo({ tmdbId: input.query }));
        }),

    getVideos: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => getMovieVideos({ tmdbId: input.query }));
        }),

    // Availability
    getAvailability: baseProcedure
        .input(z.object({
            query: z.int().positive(),
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => getMovieAvailability({ tmdbId: input.query }));
        }),

    getTrending: baseProcedure.query(async () => {
        return await runProcedure(() => getTrending());
    }),


    ///// Series /////
    searchSeriesByName: baseProcedure
        .input(z.object({
            query: z.string().min(1, "Series name is required")
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => searchSeriesByName({ title: input.query }));
        }),

    getSeriesDetails: baseProcedure 
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return await runProcedure(async () => {
                const seriesDetails = await getSeriesDetails({ tmdbId: input.query })
                const colors = await getMovieColors(seriesDetails.backdrop_path);
    
                return {
                    ...seriesDetails,
                    colors,
                };
            });
        }),

    getSeriesLogo: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => getSeriesLogo({ tmdbId: input.query }));
        }),

    getSeriesCredits: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => getSeriesCredits({ tmdbId: input.query }));
        }),

    getSeriesVideos: baseProcedure
        .input(z.object({
            query: z.int().positive()
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => getSeriesVideos({ tmdbId: input.query }));
        }),
        
    getSeriesAvailability: baseProcedure
        .input(z.object({
            query: z.int().positive(),
        }))
        .query(async ({ input }) => {
            return await runProcedure(() => getSeriesAvailability({ tmdbId: input.query }));
        }),

    getTrendingSeries: baseProcedure.query(async () => {
        return await runProcedure(() => getTrendingSeries());
    }),

});