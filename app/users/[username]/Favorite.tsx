
import MovieCard from "@/components/MovieCard";
import { Movie } from "@/lib/types/movie";
import Link from "next/link";

type MovieTabsProps = {
    favoriteMovies: {
        movie: Movie;
    }[];
    personalSelection: {
        movie: Movie;
    }[];

    username: string;
    favoriteCount: number;
};

const MAX_FAVORITES = 5;

export default function Favorite({ favoriteMovies, personalSelection, username, favoriteCount }: MovieTabsProps) {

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
            <div className="flex font-bold pb-4 space-x-10">
                <p className="font-notable">Favorites ({favoriteCount})</p>
                <Link href={`/users/${encodeURIComponent(username)}/movies?select=favorited&order=favoritedAt_desc&page=1`} className="text-gray-400 underline">
                    see all
                </Link>
            </div>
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