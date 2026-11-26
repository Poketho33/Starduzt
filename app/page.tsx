import 'server-only';

import { trpc } from '@/trpc/server';
import { Movie } from '@/lib/types/movie';
import type { Metadata } from 'next';
import { connection } from 'next/server';

import MovieCard from '@/components/MovieCard';

export const metadata: Metadata = {
  title: "Home | Starduzt",
  description: "Find out which movies are trending currently, how the Starduzt community feels about these movies and more.",
}

export default async function Home() {
  // add await connection or trpc context complains of cookies, maybe there is a better way of doing this?
  await connection();

  const data = await trpc.tmdb.getTrending();

  return (
      <div className="w-full pt-[150px] px-8 space-y-20">
        {/* Welcome and search movie */}
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-5xl font-notable">Movies are better <span className='text-secondary'>together</span>.</h1>
          <p className="max-w-3xl text-lg text-gray-400 pt-2">
            Track your favorite movies, share lists and news, and turn any movie/serie into something special with custom art and code. Open-source and free.
          </p>
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="font-notable text-2xl">Find what you're looking for</p>
          <div className="flex gap-2 w-full max-w-3xl">
            <p className="p-2 bg-secondary rounded-xl font-bold">All</p> 
            <input type="text" className='w-full bg-foreground text-background rounded-md px-1' />
          </div>
          <p className="text-gray-400 pt-2">Or go directly to</p>
          <div className="flex flex-row gap-4">
            <button className="p-2 bg-secondary rounded-xl font-bold">Movies</button>
            <button className="p-2 bg-secondary rounded-xl font-bold">Shows</button>
            <button className="p-2 bg-secondary rounded-xl font-bold">People</button>
            <button className="p-2 bg-secondary rounded-xl font-bold">Community</button>
            <button className="p-2 bg-secondary rounded-xl font-bold">Lists</button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-y-4">
          <h1 className="text-2xl font-notable">Trending</h1>
          <div className="flex gap-4 max-w-[1200px] overflow-x-auto">
            {data.results.map((m: Movie) => (
              <MovieCard movie={m} />
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center">
          <h1 className="text-2xl font-notable">Meet the community</h1>
        </div>

        <div className="flex flex-col items-center">
          <h1 className="text-2xl font-notable">Popular lists</h1>
        </div>
        
        <div className="flex flex-col items-center">
          <h1 className="text-2xl font-notable">Latest news</h1>
        </div>
      </div>
  );
}
