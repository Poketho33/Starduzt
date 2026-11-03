import 'server-only';

import { trpc } from '@/trpc/server';
import { Movie } from '@/lib/types/movie';
import MovieCard from '@/components/MovieCard';


export default async function Home() {
  const data = await trpc.tmdb.getTrending();

  return (
      <div className="w-full pt-[150px] px-8 space-y-20">
        {/* Welcome and search movie */}
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-5xl font-notable">Movies are better <span className='text-secondary'>together</span>.</h1>
          <p className="max-w-3xl text-lg text-gray-400 pt-2">
            <span className="font-notable text-white"><span className='text-secondary'>Star</span>duzt</span> is where fans
            track their favorite movies, share lists and news, and turn any movie/serie into
            something special with custom art and code. Open-source and free.
          </p>
        </div>

        <div className="flex flex-col items-center">
          <p className="">Find what you're looking for</p>
          <div className="flex">
            <p className="">-all-</p> 
            <input type="text" className='border-2 border-secondary rounded-md px-1' />
          </div>
          <p className="">Or go directly to</p>
          <div className="flex flex-row gap-4">
            <button className="p-2 bg-secondary rounded-xl font-bold">Movies</button>
            <button className="p-2 bg-secondary rounded-xl font-bold">Series</button>
            <button className="p-2 bg-secondary rounded-xl font-bold">Actors</button>
            <button className="p-2 bg-secondary rounded-xl font-bold">Users</button>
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
          <h1 className="">Meet the community</h1>
        </div>

        <div className="flex flex-col items-center">
          <h1 className="">Popular lists</h1>
        </div>
        
        <div className="flex flex-col items-center">
          <h1 className="">Latest news</h1>
        </div>
      </div>
  );
}
