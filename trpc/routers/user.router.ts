import { z } from "zod";
import { protectedProcedure, createTRPCRouter, baseProcedure } from '@/trpc/init';

import { zodActivityTypes } from "@/lib/types/activities";
import { getProfileWithUsernameSchema } from "@/lib/validation/username";
import { runProcedure } from "@/lib/validation/trycatch";

import { GetUserProfile, GetUserProfileMovies, GetUserProfileSeries } from "@/lib/user/profile";
import { GetProfileMovie, RemoveStatusFromProfileMovie, SetStatusInProfileMovie } from "@/lib/user/profileMovie";
import { zodMovieSortingOrderTypes, zodMovieSortingSelectTypes } from "@/lib/types/movieSorting";
import { getMovieDetails } from "@/lib/tmdb/getMovie";
import { searchUserByName } from "@/lib/user/search";
import { getFeaturedUsers } from "@/lib/user/featured";
import { GetUser } from "@/lib/user/user";
import { getSeriesDetails } from "@/lib/tmdb/getSeries";
import { GetProfileSeries, RemoveStatusFromProfileSeries, SetStatusInProfileSeries } from "@/lib/user/profileSeries";
import { FollowUser, GetFollowers, GetFollowing, IsFollowingUser, UnfollowUser } from "@/lib/user/follow";

export const userRouter = createTRPCRouter({

  // Profile Movies (favorite, watchlist, seen etc.)
  setStatusInProfileMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        updateType: z.enum(zodActivityTypes),
        rating: z.int().min(1).max(10).optional(),
      }).refine(
        (v) => (v.updateType === "rating") === (v.rating !== undefined),
        { message: "rating is required for rating updates and not allowed otherwise", path: ["rating"] }
      )
    )
    .mutation(async ({ input, ctx }) => {
      return await runProcedure(async () => {
        const movie = await getMovieDetails({ tmdbId: input.tmdbId });

        return await SetStatusInProfileMovie({
          userId: ctx.user.id,
          movieTMDBId: input.tmdbId,
          movieTitle: movie.title,
          movieURL: movie.poster_path ?? null,
          updateType: input.updateType,
          rating: input.rating,
        });
      });
    }),

  getProfileMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      return await runProcedure(() =>  GetProfileMovie({ userId: ctx.user.id, movieTMDBId: input.tmdbId }));
    }),

  removeStatusFromProfileMovie: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        updateType: z.enum(zodActivityTypes),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await runProcedure(() => RemoveStatusFromProfileMovie({ userId: ctx.user.id, movieTMDBId: input.tmdbId, updateType: input.updateType }));
    }),

  

  getUserProfile: baseProcedure
    .input(
      z.object({
        username: getProfileWithUsernameSchema,
      })
    )
    .query(async ({ input }) => {
      return await runProcedure(() => GetUserProfile({ username: input.username }));       
    }),

  getUserProfileMovies: baseProcedure
    .input(
      z.object({
        username: getProfileWithUsernameSchema,
        page: z.int().positive().max(1000),
        select: z.array(z.enum(zodMovieSortingSelectTypes)).min(1, "Pick at least one")  
          .transform((arr) => [...new Set(arr)]), // drop duplicates
        order: z.enum(zodMovieSortingOrderTypes),
      })
    )
    .query(async ({ input }) => {
      return await runProcedure(() => GetUserProfileMovies({ username: input.username, page: input.page, select: input.select, order: input.order }));
    }),

  searchUserByName: baseProcedure 
    .input(
      z.object({
        username: getProfileWithUsernameSchema,
      })
    )
    .query(async ({ input }) => {
      return await runProcedure(() => searchUserByName({ username: input.username }));
    }),


  getFeatured: baseProcedure.query(async () => {
      return await runProcedure(() => getFeaturedUsers());
    }),

  getUser: protectedProcedure
    .query(async ({ ctx }) => {
      return await runProcedure(() => GetUser({ userId: ctx.user.id }));
    }),



  ///// Series /////
  setStatusInProfileSeries: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        updateType: z.enum(zodActivityTypes),
        rating: z.int().min(1).max(10).optional(),
      }).refine(
        (v) => (v.updateType === "rating") === (v.rating !== undefined),
        { message: "rating is required for rating updates and not allowed otherwise", path: ["rating"] }
      )
    )
    .mutation(async ({ input, ctx }) => {
      return await runProcedure(async () => {
        const series = await getSeriesDetails({ tmdbId: input.tmdbId });

        return await SetStatusInProfileSeries({
          userId: ctx.user.id,
          tmdbId: input.tmdbId,
          title: series.name,
          posterPath: series.poster_path ?? null,
          updateType: input.updateType,
          rating: input.rating,
        });
      });
    }),

  getProfileSeries: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      return await runProcedure(() =>  GetProfileSeries({ userId: ctx.user.id, tmdbId: input.tmdbId }));
    }),

  removeStatusFromProfileSeries: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        updateType: z.enum(zodActivityTypes),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await runProcedure(() => RemoveStatusFromProfileSeries({ userId: ctx.user.id, tmdbId: input.tmdbId, updateType: input.updateType }));
    }),

  getUserProfileSeries: baseProcedure
    .input(
      z.object({
        username: getProfileWithUsernameSchema,
        page: z.int().positive(),
        select: z.array(z.enum(zodMovieSortingSelectTypes)).min(1, "Pick at least one")  
          .transform((arr) => [...new Set(arr)]), // drop duplicates
        order: z.enum(zodMovieSortingOrderTypes),
      })
    )
    .query(async ({ input }) => {
      return await runProcedure(() => GetUserProfileSeries({ username: input.username, page: input.page, select: input.select, order: input.order }));
    }),


  // follow
  followUser: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await runProcedure(() => FollowUser({ userId: ctx.user.id, userIdToFollow: input.userId }));
    }),

  isFollowingUser: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      return await runProcedure(() => IsFollowingUser({ userId: ctx.user.id, userIdToFollow: input.userId }));
    }),

  unfollowUser: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await runProcedure(() => UnfollowUser({ userId: ctx.user.id, userIdToFollow: input.userId }));
    }),

  getFollowers: baseProcedure
    .input(
      z.object({
        username: getProfileWithUsernameSchema,
        page: z.int().positive().max(1000),
      })
    )
    .query(async ({ input }) => {
      return await runProcedure(() => GetFollowers({ username: input.username, page: input.page }));
    }),

  getFollowing: baseProcedure
    .input(
      z.object({
        username: getProfileWithUsernameSchema,
        page: z.int().positive().max(1000),
      })
    )
    .query(async ({ input }) => {
      return await runProcedure(() => GetFollowing({ username: input.username, page: input.page }));
    }),

});