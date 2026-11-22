import MovieCard from "@/components/MovieCard";
import { Movie } from "@/lib/types/movie";
import Link from "next/link";

type MovieTabsProps = {
    movies: Array<{
        movie: Movie;
    }>;

    username: string;
    watchlistCount: number;
};

export default function WatchList({ movies, username, watchlistCount }: MovieTabsProps) {

    return (
        <div className="">
            <div className="flex font-bold pb-4 space-x-10">
                <p className="font-notable">Watchlist ({watchlistCount})</p>
                <Link href={`/users/${encodeURIComponent(username)}/movies?select=watchlisted&page=1&order=watchlistedAt_desc`} className="text-gray-400 underline">see all</Link>
            </div>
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