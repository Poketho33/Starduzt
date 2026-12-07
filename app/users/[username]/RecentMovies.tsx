import type { Movie } from "@/lib/types/movie";

import { ExtendedMovieCard } from "@/components/MovieCard";

type MovieTabsProps = {
    movies: {
        favoritedAt: boolean;
        rating: number | null;
        seenCount: number;
        movie: Movie;
    }[];
};

export default function RecentMovies({ movies }: MovieTabsProps) {

    return (
        <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
            {movies.slice(0, 5).map((item, index) => (
                <ExtendedMovieCard 
                    key={index}
                    movie={item.movie}
                    favorited={item.favoritedAt}
                    rating={item.rating ?? 0}
                    seenCount={item.seenCount}
                />
            ))}
        </div>
    );
}