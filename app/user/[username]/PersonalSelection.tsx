

import MovieCard from "@/components/MovieCard";

type MovieTabsProps = {
  movies: Array<{
    order: number;
    movie: {
      tmdbId: number;
      title: string;
      imgURL?: string | null;
    };
  }>;
};

export default function PersonalSelection({ movies }: MovieTabsProps) {

  return (
    <div>
      <p className="font-bold pb-4">Personal selection</p>
      <div className="flex flex-row space-x-4">
        {movies
        //   .filter((item) => item.movie !== null)
          .map((item) => (
            <MovieCard
              key={item.order}
              tmdbId={item.movie.tmdbId}
              title={item.movie.title}
              poster_path={item.movie.imgURL ?? ""}
            />
          ))}
      </div>
    </div>
  );
}