import MovieCard from "@/components/MovieCard";
import { Movie } from "@/lib/types/movie";

type MovieTabsProps = {
  movies: Array<{
    movie: Movie;
  }>;
};

export default function WatchList({ movies }: MovieTabsProps) {

    return (
        <div className="">
            <p className="font-bold pb-4">Watchlist</p>
            <div className="flex flex-row space-x-4">
                {movies.slice(0, 5).map((item, index) => (
                    <MovieCard 
                        key={index}
                        movie={item.movie} 
                    />
                ))}
            </div>

        </div>
    );
}