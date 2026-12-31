import { z } from "zod";
import { protectedProcedure, createTRPCRouter } from '@/trpc/init';

import { usernameSchema } from "@/lib/validation/username";
import { inputTextSchema } from "@/lib/validation/textInput";
import { runProcedure } from "@/lib/validation/trycatch";

import type { Movie } from "@/lib/types/movie";

import { GetSettings, UpdateSettingsMovies, UpdateSettingsProfile, UpdateSettingsSeries } from "@/lib/user/settings";
import { GetNameTaken } from "@/lib/user/name";
import { getMovieDetails } from "@/lib/tmdb/getMovie";
import { getSeriesDetails } from "@/lib/tmdb/getSeries";
import { filmInputSchema } from "@/lib/types/data";
import { ImportData } from "@/lib/user/profileData";
// import { DeleteUser } from "@/lib/user/profileData";


export const settingsRouter = createTRPCRouter({
  getSettings: protectedProcedure 
    .query(async ({ ctx }) => {
      return await runProcedure(() => GetSettings({ userId: ctx.user.id }));
    }),

  updateSettingsProfile: protectedProcedure
    .input(
      z.object({
        username: usernameSchema,
        // maybe add optional tag?
        bio: inputTextSchema,
        mood: inputTextSchema,
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await runProcedure(() => UpdateSettingsProfile({ userId: ctx.user.id, username: input.username, bio: input.bio, mood: input.mood }));
    }),    

  updateSettingsMovies: protectedProcedure
    .input(
      z.object({
        obsession: z.number().min(-1),
        personalSelection: z.array(z.tuple([
          z.number().min(0).max(4), // order
          z.number().min(-1),       // tmdbId
        ])).min(5).max(5, "Personal selection cannot exceed 5 items"),
      })
      .refine(
        (data) => {
          const orders = data.personalSelection.map(([order, _]) => order);
          return new Set(orders).size === orders.length;
        },
        { message: "Duplicate slot position found in selection." }
      ),
    )
    .mutation(async ({ input, ctx }) => {
      return await runProcedure(async () => {
        const deleteSelection: number[] = [];
        const fetchTargets: { order: number; tmdbId: number }[] = [];

        for (const [order, tmdbId] of input.personalSelection) {
          if (tmdbId === -1) {
            deleteSelection.push(order);
          } else {
            fetchTargets.push({ order, tmdbId });
          }
        }
    
        let movieData: Movie | null = null;
        if (input.obsession !== -1) {
          const movie = await getMovieDetails({ tmdbId: input.obsession });

          if (movie) {
            movieData = {
              tmdbId: movie.id,
              title: movie.title,
              imgURL: movie.poster_path ?? null,
            };
          }
        }

        const personalSelection = await Promise.all(
          fetchTargets.map(async ({ tmdbId, order }) => {
            const movie = await getMovieDetails({ tmdbId });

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

        return await UpdateSettingsMovies({
          userId: ctx.user.id,
          obsession: movieData,
          deleteSelection: deleteSelection,
          personalSelection: personalSelection
        });
      });
    }),


  getNameTaken: protectedProcedure
    .input(
      z.object({
        username: usernameSchema,
      })
    )
    .query(async ({ input, ctx }) => {
      return await runProcedure(() => GetNameTaken({ username: input.username, userId: ctx.user.id }));
    }),


  ///// User data /////
  // deleteUser: protectedProcedure
  //   .mutation(async ({ ctx }) => {
  //       return await runProcedure(() => DeleteUser({ userId: ctx.user.id }));
  //   }),

  importData: protectedProcedure
    .input(
      z.object({
        rows: z.array(
          filmInputSchema
        ).min(1).max(250)
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await runProcedure(() => ImportData({ userId: ctx.user.id, rows: input.rows }));
    }),



  ///// Series /////
  updateSettingsSeries: protectedProcedure
    .input(
      z.object({
        // obsession: z.number().min(-1),
        personalSelection: z.array(z.tuple([
          z.number().min(0).max(4), // order
          z.number().min(-1),       // tmdbId
        ])).min(5).max(5, "Personal selection cannot exceed 5 items"),
      })
      .refine(
        (data) => {
          const orders = data.personalSelection.map(([order, _]) => order);
          return new Set(orders).size === orders.length;
        },
        { message: "Duplicate slot position found in selection." }
      ),
    )
    .mutation(async ({ input, ctx }) => {
      return await runProcedure(async () => {
        const deleteSelection: number[] = [];
        const fetchTargets: { order: number; tmdbId: number }[] = [];

        for (const [order, tmdbId] of input.personalSelection) {
          if (tmdbId === -1) {
            deleteSelection.push(order);
          } else {
            fetchTargets.push({ order, tmdbId });
          }
        }
    
        // let movieData: Movie | null = null;
        // if (input.obsession !== -1) {
        //   const movie = await getMovieDetails({ tmdbId: input.obsession });

        //   if (movie) {
        //     movieData = {
        //       tmdbId: movie.id,
        //       title: movie.title,
        //       imgURL: movie.poster_path ?? null,
        //     };
        //   }
        // }

        const personalSelection = await Promise.all(
          fetchTargets.map(async ({ tmdbId, order }) => {
            const series = await getSeriesDetails({ tmdbId });

            return {
              order,
              series: {
                tmdbId: series.id,
                title: series.name,
                imgURL: series.poster_path ?? null,
              },
            };
          })
        );

        return await UpdateSettingsSeries({
          userId: ctx.user.id,
          // obsession: movieData,
          deleteSelection: deleteSelection,
          personalSelection: personalSelection
        });
      });
    }),

});