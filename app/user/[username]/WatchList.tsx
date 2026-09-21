import MovieCard from "@/components/MovieCard";

type MovieTabsProps = {
    movies: Array<{
        id: string;
        tmdbId: number;
        title: string;
        imgURL?: string | null;
    }>;
};

export default function WatchList({ movies }: MovieTabsProps) {

    return (
        <div className="">
            <p className="font-bold pb-4">Watchlist</p>
            <div className="flex flex-row space-x-4">
                {movies.map((item) => (
                    <MovieCard 
                        key={item.id}
                        tmdbId={item.tmdbId}
                        title={item.title} 
                        poster_path={item.imgURL ?? ""} 
                    />
                ))}
            </div>

        </div>
    );
}