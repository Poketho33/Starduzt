import { z } from "zod";
import { protectedProcedure, createTRPCRouter, baseProcedure } from '@/trpc/init';

import { GetFavoriteMovie, RemoveFavoriteMovie, SetFavoriteMovie } from "@/lib/user/favorite";
import { GetWatchListMovie, RemoveWatchListMovie, SetWatchListMovie } from "@/lib/user/watchList";
import { UpdateSettings } from "@/lib/user/settings";
import { GetUserProfile } from "@/lib/user/profile";
import { SearchByUrl } from '@/lib/tmdb/search';

export const userRouter = createTRPCRouter({

  // Favorite movies
  setFavorite: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
        // get movie title and img url
        const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.tmdbId)}`;

        const movie = await SearchByUrl({
            tmdbUrl: url,
        });

        const result = await SetFavoriteMovie({
          userId: ctx.user.id,
          movieTMDBId: input.tmdbId,
          movieTitle: movie.title,
          movieURL: movie.poster_path ?? null,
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
      })
    )
    .mutation(async ({ input, ctx }) => {
      const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.tmdbId)}`;

      const movie = await SearchByUrl({
          tmdbUrl: url,
      });

      const result = await SetWatchListMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
        movieTitle: movie.title,
        movieURL: movie.poster_path ?? null,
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
        obsession: z.number().positive(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.obsession)}`;

      const movie = await SearchByUrl({
          tmdbUrl: url,
      });

      const result = await UpdateSettings({
        userId: ctx.user.id,
        username: input.username,
        bio: input.bio,
        mood: input.mood,
        obsession: {
          tmdbId: movie.id,
          title: movie.title,
          imgUrl: movie.poster_path ?? null
        },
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