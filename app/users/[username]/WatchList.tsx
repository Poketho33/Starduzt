import MovieCard from "@/components/MovieCard";
import { Movie } from "@/lib/types/movie";

type MovieTabsProps = {
    movies: Array<{
        movie: Movie;
    }>;
};

export default function WatchList({ movies }: MovieTabsProps) {

    return (
        <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
            {movies.slice(0, 5).map((item, index) => (
                <MovieCard 
                    key={index}
                    movie={item.movie} 
                />
            ))}
        </div>
    );
}