import 'server-only';

import { trpc } from '@/trpc/server';
import { Movie } from '@/lib/types/movie';
import type { Metadata } from 'next';
import { connection } from 'next/server';

import MovieCard from '@/components/MovieCard';
import Search from './Search';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "Home | Starduzt",
  description: "Find out which movies are trending currently, how the Starduzt community feels about these movies and more.",
}

export default async function Home() {
  // add await connection or trpc context complains of cookies, maybe there is a better way of doing this?
  await connection();

  const trendingMovies = await trpc.tmdb.getTrending();
  const featuredUsers = await trpc.user.getFeatured();

  return (
      <div className="w-full pt-25 md:pt-35 lg:pt-40 xl:pt-50 px-8 md:px-12 space-y-20">
        {/* Welcome and search movie */}
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-2xl md:text-3xl xl:text-4xl 2xl:text-5xl font-notable">Movies are better <span className='text-secondary'>together</span>.</h1>
          <p className="max-w-3xl text-sm md:text-base md:text-lg text-gray-400 pt-2">
            Track your favorite movies, share lists and news, and turn any movie/serie into something special with custom art and code. Open-source and free.
          </p>
        </div>

        <Search />

        <div className="flex flex-col items-center gap-y-4">
          <h1 className="text-lg md:text-2xl font-notable">Trending</h1>
          <div className="flex gap-4 max-w-[min(100%,1200px)] overflow-x-auto">
            {trendingMovies.results.map((m: Movie) => (
              <MovieCard movie={m} key={m.tmdbId} />
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-y-4">
          <h1 className="text-lg md:text-2xl font-notable">Meet the community</h1>
          <div className="flex flex-wrap gap-4 max-w-[min(100%,1200px)] overflow-x-auto">
            {featuredUsers.map((u) => (
              <Link href={`/users/${encodeURIComponent(u.username)}`} key={u.username} className="flex flex-col items-center gap-2">
                <div className="relative min-w-15 min-h-15 size-15 md:min-w-25 md:min-h-25 md:size-25 rounded-full overflow-hidden">
                  {u.image ? 
                    <Image 
                      src={u.image}
                      alt={`${u.username} avatar`}
                      fill
                      unoptimized
                    />
                  :
                    <div className="size-full text-sm flex items-center justify-center text-gray-400 bg-gray-900">
                      No avatar
                    </div>
                  }
                </div>
                <p className="font-bold text-base md:text-lg">
                  {u.username}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-y-4">
          <h1 className="text-lg md:text-2xl font-notable">Popular lists</h1>
          <p className="">Coming soon...</p>
        </div>
        
        <div className="flex flex-col items-center gap-y-4">
          <h1 className="text-lg md:text-2xl font-notable">Latest news</h1>
          <p className="">Coming soon...</p>
        </div>
      </div>
  );
}
