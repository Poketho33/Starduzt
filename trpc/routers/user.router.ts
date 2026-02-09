import { z } from "zod";
import { protectedProcedure, createTRPCRouter } from '@/trpc/init';

import { GetFavoriteMovie, RemoveFavoriteMovie, SetFavoriteMovie } from "@/lib/user/favorite";
import { GetWatchListMovie, RemoveWatchListMovie, SetWatchListMovie } from "@/lib/user/watchList";

export const userRouter = createTRPCRouter({

  // Favorite movies
  setFavorite: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        movieURL: z.string().min(1).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
        const result = await SetFavoriteMovie({
          userId: ctx.user.id,
            movieTMDBId: input.tmdbId,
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

});