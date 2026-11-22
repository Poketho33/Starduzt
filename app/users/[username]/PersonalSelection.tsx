

import MovieCard from "@/components/MovieCard";
import { Movie } from "@/lib/types/movie";

type MovieTabsProps = {
  movies: Array<{
    order: number;
    movie: Movie;
  }>;
};

export default function PersonalSelection({ movies }: MovieTabsProps) {

  return (
    <div>
      <p className="font-notable pb-4">Personal selection</p>
      <div className="flex flex-row space-x-4">
        {movies
          .map((item) => (
            <MovieCard
              key={item.order}
              movie={item.movie}
            />
          ))}
      </div>
    </div>
  );
}