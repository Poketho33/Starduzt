import { z } from "zod";
import { protectedProcedure, createTRPCRouter } from '@/trpc/init';

import { GetFavoriteMovie, RemoveFavoriteMovie, SetFavoriteMovie } from "@/lib/user/favorite";

export const userRouter = createTRPCRouter({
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
});