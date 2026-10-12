
import MovieCard from "@/components/MovieCard";
import { Movie } from "@/lib/types/movie";

type MovieTabsProps = {
    favoriteMovies: {
        movie: Movie;
    }[];
    personalSelection: {
        movie: Movie;
    }[];
};

const MAX_FAVORITES = 5;

export default function Favorite({ favoriteMovies, personalSelection }: MovieTabsProps) {

    const personalTmdbIds = new Set(
        personalSelection.map((ps) => ps.movie.tmdbId)
    );

    const favorites: Movie[] = [];
    for (const fm of favoriteMovies) {
        if (personalTmdbIds.has(fm.movie.tmdbId)) continue;
        favorites.push(fm.movie);
        if (favorites.length === MAX_FAVORITES) break;
    }

    return (
        <div className="">
            <p className="font-bold pb-4">Favorites</p>
            <div className="flex flex-row space-x-4">
                {favorites.slice(0, 5).map((item, index) => (
                    <MovieCard 
                        key={index}
                        movie={item} 
                    />
                ))}
            </div>
        </div>
    );
}