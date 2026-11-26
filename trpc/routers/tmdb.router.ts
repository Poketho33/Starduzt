import { z } from "zod";
import { baseProcedure, createTRPCRouter } from '../init';

import { getMovieDetails, getMovieCredits, getMovieLogo, getMovieVideos, getMovieCollection, getMovieAvailability, searchMovieByName } from '@/lib/tmdb/getMovie';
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
            return await searchMovieByName({ title: input.query });
        }),
        
    // Get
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