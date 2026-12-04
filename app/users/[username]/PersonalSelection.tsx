

import MovieCard from "@/components/MovieCard";
import { Movie } from "@/lib/types/movie";

type MovieTabsProps = {
  movies: Array<{
    order: number;
    movie: Movie;
  }>;
};

export default function PersonalSelection({ movies }: MovieTabsProps) {
  const byOrder = new Map(movies.map((item) => [item.order, item.movie]));

  const slots = Array.from({ length: 5 }, (_, index) => {
    const order = index;
    return {
      order,
      movie: byOrder.get(order) ?? null,
    };
  });

  return (
    <div>
      <p className="font-notable pb-4">Personal selection</p>
      <div className="flex flex-row space-x-4">
        {slots.map((slot) => (
          slot.movie ?
            <MovieCard
              key={slot.order}
              movie={slot.movie}
            />
          :
            // empty spots for empty movies in order, might remove later, not sure whether i like it, but it gives more options to users
            <div key={slot.order} className="w-25 md:w-30 lg:w-45 aspect-2/3">
              
            </div>
        ))}
      </div>
    </div>
  );
}