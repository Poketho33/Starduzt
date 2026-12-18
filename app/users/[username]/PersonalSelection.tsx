

import MovieCard from "@/components/MovieCard";
import { Movie } from "@/lib/types/movie";
import { Series } from "@/lib/types/series";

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
    <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
      {slots.map((slot) => (
        slot.movie ?
          <MovieCard
            key={slot.order}
            movie={slot.movie}
          />
        :
          // empty spots for empty movies in order, might remove later, not sure whether i like it, but it gives more options to users
          <div key={slot.order} className="w-25 md:w-30 lg:w-40 2xl:w-45 aspect-2/3">
            
          </div>
      ))}
    </div>
  );
}



type PersonalSelectionSeriesProps = {
  series: Array<{
    order: number;
    series: Series;
  }>;
};

export function PersonalSelectionSeries({ series } : PersonalSelectionSeriesProps){
  const byOrder = new Map(series.map((item) => [item.order, item.series]));

  const slots = Array.from({ length: 5 }, (_, index) => {
    const order = index;
    return {
      order,
      series: byOrder.get(order) ?? null,
    };
  });

  return (
    <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
      {slots.map((slot) => (
        slot.series ?
          <MovieCard
            key={slot.order}
            movie={slot.series}
          />
        :
          // empty spots for empty movies in order, might remove later, not sure whether i like it, but it gives more options to users
          <div key={slot.order} className="w-25 md:w-30 lg:w-40 2xl:w-45 aspect-2/3">
            
          </div>
      ))}
    </div>
  );
}