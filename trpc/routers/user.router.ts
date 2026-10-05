import { z } from "zod";
import { protectedProcedure, createTRPCRouter, baseProcedure } from '@/trpc/init';

import { zodActivityTypes } from "@/lib/types/activities";

import { UpdateSettings, updatePersonalSelection } from "@/lib/user/settings";
import { GetUserProfile } from "@/lib/user/profile";
import { SearchByUrl } from '@/lib/tmdb/search';
import { GetProfileMovie, RemoveStatusFromProfileMovie, SetStatusInProfileMovie } from "@/lib/user/profileMovie";
import { GetNameTaken } from "@/lib/user/name";

const RESERVED = new Set(["admin", "api", "settings", "login", "logout", "signup", "register", "profile"]);

export const userRouter = createTRPCRouter({

  // Profile Movies (favorite, watchlist, seen etc.)
  setStatusInProfileMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        updateType: z.enum(zodActivityTypes),
      })
    )
    .mutation(async ({ input, ctx }) => {
        // get movie title and img url
        const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(input.tmdbId)}`;

        const movie = await SearchByUrl({
          tmdbUrl: url,
        });

        return await SetStatusInProfileMovie({
          userId: ctx.user.id,
          movieTMDBId: input.tmdbId,
          movieTitle: movie.title,
          movieURL: movie.poster_path ?? null,
          updateType: input.updateType,
        });
    }),

  // Profile Movies (favorite, watchlist, seen etc.)
  getProfileMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
        return await GetProfileMovie({
          userId: ctx.user.id,
          movieTMDBId: input.tmdbId,
        });
    }),

  removeStatusFromProfileMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        updateType: z.enum(zodActivityTypes),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await RemoveStatusFromProfileMovie({
        userId: ctx.user.id,
        movieTMDBId: input.tmdbId,
        updateType: input.updateType,
      });
    }),

  

  // profile items
  updateSettings: protectedProcedure
    .input(
      z.object({
        username: z.string().min(1).max(30).trim().normalize("NFKC")
          .regex(new RegExp(/^[\p{L}\p{N}.\-\u2800-\u28FF]{1,30}$/u), 'Username must be 1-30 characters with no spaces or special characters')
          .refine((s) => !s.startsWith(".") && !s.endsWith("."), "Username can't start or end with a dot")
          .refine((s) => !RESERVED.has(s.toLowerCase()), "That username is reserved"),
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

    getNameTaken: protectedProcedure
      .input(
        z.object({
          username: z.string().min(1).max(30).trim().normalize("NFKC")
            .regex(new RegExp(/^[\p{L}\p{N}.\-\u2800-\u28FF]{1,30}$/u), 'Username must be 1-30 characters with no spaces or special characters')
            .refine((s) => !s.startsWith(".") && !s.endsWith("."), "Username can't start or end with a dot")
            .refine((s) => !RESERVED.has(s.toLowerCase()), "That username is reserved"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return await GetNameTaken({ username: input.username, userId: ctx.user.id });
      }),

  

  getUserProfile: baseProcedure
    .input(
      z.object({
        username: z.string().min(1).max(30).trim().normalize("NFKC").optional(),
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