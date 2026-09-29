import { z } from "zod";
import { protectedProcedure, createTRPCRouter, baseProcedure } from '@/trpc/init';

import { GetFavoriteMovie, RemoveFavoriteMovie, SetFavoriteMovie } from "@/lib/user/favorite";
import { GetWatchListMovie, RemoveWatchListMovie, SetWatchListMovie } from "@/lib/user/watchList";
import { GetSeenMovie, RemoveSeenMovie, SetSeenMovie } from "@/lib/user/seen";
import { UpdateSettings, updatePersonalSelection } from "@/lib/user/settings";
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

        return await SetFavoriteMovie({
          userId: ctx.user.id,
          movieTMDBId: input.tmdbId,
          movieTitle: movie.title,
          movieURL: movie.poster_path ?? null,
        });
    }),

  getFavorite: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      return await GetFavoriteMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
    }),

  removeFavorite: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await RemoveFavoriteMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
    }),


  // Watchlist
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

      return await SetWatchListMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
        movieTitle: movie.title,
        movieURL: movie.poster_path ?? null,
      });
    }),

  getWatchListMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      return await GetWatchListMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
    }),

  removeWatchListMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await RemoveWatchListMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
    }),


  // Seen Movies
  setSeen: protectedProcedure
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

        return await SetSeenMovie({
          userId: ctx.user.id,
          movieTMDBId: input.tmdbId,
          movieTitle: movie.title,
          movieURL: movie.poster_path ?? null,
        });
    }),

  getSeen: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      return await GetSeenMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
    }),

  removeSeen: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await RemoveSeenMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
      });
    }),


  // profile items
  updateSettings: protectedProcedure
    .input(
      z.object({
        username: z.string(),
        bio: z.string(),
        mood: z.string(),
        obsession: z.number().min(-1),
        personalSelection: z.array(z.tuple([
          z.number().min(-1),       // tmdbId
          z.number().min(0).max(4), // order
        ])).min(5).max(5, "Personal selection cannot exceed 5 items"),
      })
      .refine(
        (data) => {
          const orders = data.personalSelection.map(([_, order]) => order);
          return new Set(orders).size === orders.length;
        },
        { message: "Duplicate slot position found in selection." }
      ),
    )
    .mutation(async ({ input, ctx }) => {
      const deleteSelection: number[] = [];
      const fetchTargets: { tmdbId: number; order: number }[] = [];

      let movieData: { tmdbId: number; title: string; imgUrl: string | null } | null = null;

      for (const [tmdbId, order] of input.personalSelection) {
        if (tmdbId === -1) {
          deleteSelection.push(order);
        } else {
          fetchTargets.push({ tmdbId, order });
        }
      }

      if (input.obsession !== -1) {
        const movie = await SearchByUrl({ tmdbUrl: `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.obsession)}` });

        if (movie) {
          movieData = {
            tmdbId: movie.id,
            title: movie.title,
            imgUrl: movie.poster_path ?? null,
          };
        }
      }

      const personalSelection = await Promise.all(
        fetchTargets.map(async ({ tmdbId, order }) => {
          const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}`;

          const movie = await SearchByUrl({ tmdbUrl: url });

          return {
            order,
            movie: {
              tmdbId: movie.id,
              title: movie.title,
              imgURL: movie.poster_path ?? null,
            },
          };
        })
      );

      // console.log([input.username, ctx.user.id]);

      return await UpdateSettings({
        userId: ctx.user.id,
        username: input.username,
        bio: input.bio,
        mood: input.mood,
        obsession: movieData,
      }) && await updatePersonalSelection({
        userId: ctx.user.id,
        deleteSelection: deleteSelection,
        personalSelection: personalSelection
      });
    }),

  // updatePersonalSelection: protectedProcedure
  //   .input(
  //     z.object({
  //       personalSelection: z.array(z.tuple([
  //         z.number().min(-1),               // tmdbId
  //         z.number().min(0).max(4), // order
  //       ])).min(1).max(5, "Personal selection cannot exceed 5 items"),
  //     })
  //     .refine(
  //       (data) => {
  //         const orders = data.personalSelection.map(([_, order]) => order);
  //         return new Set(orders).size === orders.length;
  //       },
  //       { message: "Duplicate slot position found in selection." }
  //     )
  //   )
  //   .mutation(async ({ input, ctx }) => {
  //     const deleteSelection: number[] = [];
  //     const fetchTargets: { tmdbId: number; order: number }[] = [];

  //     for (const [tmdbId, order] of input.personalSelection) {
  //       if (tmdbId === -1) {
  //         deleteSelection.push(order);
  //       } else {
  //         fetchTargets.push({ tmdbId, order });
  //       }
  //     }

  //     // maybe fetch in the updatePersonalSelection instead of the router?

  //     const personalSelection = await Promise.all(
  //       fetchTargets.map(async ({ tmdbId, order }) => {
  //         const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}`;

  //         const movie = await SearchByUrl({ tmdbUrl: url });

  //         return {
  //           order,
  //           movie: {
  //             tmdbId: movie.id,
  //             title: movie.title,
  //             imgURL: movie.poster_path ?? null,
  //           },
  //         };
  //       })
  //     );


  //     return await updatePersonalSelection({
  //       userId: ctx.user.id,
  //       deleteSelection: deleteSelection,
  //       personalSelection: personalSelection
  //     });
  // }),

  getUserProfile: baseProcedure
    .input(
      z.object({
        username: z.string().min(1).optional(),
        userId: z.string().min(1).optional()
      })
    )
    .query(async ({ input }) => {
      return await GetUserProfile({
        username: input.username,
        userId: input.userId
      });
    }),

});