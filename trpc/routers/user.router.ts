import { z } from "zod";
import { protectedProcedure, createTRPCRouter } from '@/trpc/init';

import SetFavoriteMovie from "@/lib/user/favorite";

export const userRouter = createTRPCRouter({
    setFavorite: protectedProcedure
    .input(
      z.object({
        userId: z.string().min(1),
        tmdbId: z.number(),
        movieURL: z.string().min(1).optional(),
      })
    )
    .mutation(async ({ input }) => {
        const result = await SetFavoriteMovie({
            userId: input.userId,
            movieTMDBId: input.tmdbId,
            movieURL: input.movieURL ?? null,
        });

        return result;
    }),
});