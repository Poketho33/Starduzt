import { z } from "zod";
import { protectedProcedure, createTRPCRouter, baseProcedure } from '@/trpc/init';

import { GetFavoriteMovie, RemoveFavoriteMovie, SetFavoriteMovie } from "@/lib/user/favorite";
import { GetWatchListMovie, RemoveWatchListMovie, SetWatchListMovie } from "@/lib/user/watchList";
import { UpdateSettings } from "@/lib/user/settings";
import { GetUserProfile } from "@/lib/user/profile";

export const userRouter = createTRPCRouter({

  // Favorite movies
  setFavorite: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        title: z.string().min(1),
        movieURL: z.string().min(1).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
        const result = await SetFavoriteMovie({
          userId: ctx.user.id,
            movieTMDBId: input.tmdbId,
            movieTitle: input.title,
            movieURL: input.movieURL ?? null,
        });
        return result;
    }),

  getFavorite: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      const result = await GetFavoriteMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
      return result;
    }),

  removeFavorite: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const result = await RemoveFavoriteMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
      return result;
    }),

  // Watch list
  setWatchListMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        movieURL: z.string().min(1).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const result = await SetWatchListMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
        movieURL: input.movieURL ?? null,
      });
      return result;
    }),

  getWatchListMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      const result = await GetWatchListMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
      return result;
    }),

  removeWatchListMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const result = await RemoveWatchListMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
      return result;
    }),


  // profile items
  updateSettings: protectedProcedure
    .input(
      z.object({
        username: z.string(),
        bio: z.string(),
        mood: z.string(),
        obsession: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const result = await UpdateSettings({
        userId: ctx.user.id,
        username: input.username,
        bio: input.bio,
        mood: input.mood,
        obsession: input.obsession,
      });
      return result;
    }),

  getUserProfile: baseProcedure
    .input(
      z.object({
        username: z.string(),
      })
    )
    .query(async ({ input }) => {
      const result = await GetUserProfile({
        username: input.username,
      });
      return result;
    }),

});