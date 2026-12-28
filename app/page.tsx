import 'server-only';

import { caller } from '@/trpc/server';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';

import Search from './Search';
import Trending from './Trending';
import { Loader } from '@/components/Loader';
import FeaturedUsers from './FeaturedUsers';

export const metadata: Metadata = {
  title: "Starduzt - Free & open-source movie and series tracker",
  description: "Find out which movies and series are trending currently, how the Starduzt community feels about them and more.",
}

export default async function Home() {
  // add await connection or trpc context complains of cookies, maybe there is a better way of doing this?
  await connection();

  const trendingPromise = caller.tmdb.getTrending();
  const trendingSeriesPromise = caller.tmdb.getTrendingSeries();
  const featuredUsersPromise = caller.user.getFeatured();

  return (
      <div className="w-full py-25 md:py-35 lg:py-40 xl:py-50 px-8 md:px-12 space-y-20">
        {/* Welcome and search movie */}
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-2xl md:text-3xl xl:text-4xl 2xl:text-5xl font-notable">Movies are better <span className='text-secondary'>together</span>.</h1>
          <p className="max-w-3xl text-sm md:text-base md:text-lg text-gray-400 pt-2">
            Track your favorite movies, share lists and news, and turn any movie/serie into something special with custom art and code. Open-source and free,  with Starduzt.
          </p>
        </div>

        <Search />

        <div className="flex flex-col items-center gap-y-4">
          <h2 className="text-lg md:text-2xl font-notable">Trending Movies</h2>
          <Suspense fallback={
            <div className='w-full flex items-center justify-center'>
              <Loader />
            </div>
          }>
            <Trending mediaType="movie" trendingPromise={trendingPromise} />
          </Suspense>
        </div>
        
        <div className="flex flex-col items-center gap-y-4">
          <h2 className="text-lg md:text-2xl font-notable">Trending Series</h2>
          <Suspense fallback={
            <div className='w-full flex items-center justify-center'>
              <Loader />
            </div>
          }>
            <Trending mediaType="series" trendingPromise={trendingSeriesPromise} />
          </Suspense>
        </div>

        <div className="flex flex-col items-center gap-y-4">
          <h2 className="text-lg md:text-2xl font-notable">Meet the community</h2>
          <Suspense fallback={
            <div className='w-full flex items-center justify-center'>
              <Loader />
            </div>
          }>
            <FeaturedUsers featuredUsersPromise={featuredUsersPromise} />
          </Suspense>
        </div>

        {/* <div className="flex flex-col items-center gap-y-4">
          <h2 className="text-lg md:text-2xl font-notable">Popular lists</h2>
          <p className="">Coming soon...</p>
        </div>
        
        <div className="flex flex-col items-center gap-y-4">
          <h2 className="text-lg md:text-2xl font-notable">Latest news</h2>
          <p className="">Coming soon...</p>
        </div> */}
      </div>
  );
}
