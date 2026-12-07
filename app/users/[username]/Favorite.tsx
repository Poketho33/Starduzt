
import { ExtendedMovieCard } from "@/components/MovieCard";
import { Movie } from "@/lib/types/movie";

type MovieTabsProps = {
    movies: {
        rating: number | null;
        seenCount: number;
        movie: Movie;
    }[];
};

export default function Favorite({ movies }: MovieTabsProps) {

    return (
        <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
            {movies.slice(0, 5).map((item, index) => (
                <ExtendedMovieCard 
                    key={index}
                    movie={item.movie}
                    rating={item.rating ?? 0} 
                    seenCount={item.seenCount}
                />
            ))}
        </div>
    );
}