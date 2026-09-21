

import MovieCard from "@/components/MovieCard";

type MovieTabsProps = {
    movies: Array<{
        id: string;
        order: number;
        movie: {
            id: string;
            tmdbId: number;
            title: string;
            imgURL?: string | null;
        };
    }>;
};

export default function PersonalSelection({ movies }: MovieTabsProps) {

    return (
        <div className="">

            {/* Personal Selection */}
            <p className="font-bold pb-4">Personal selection</p>

            <div className="flex flex-row space-x-4">
                {movies.map((item) => (
                    <MovieCard 
                        key={item.id}
                        tmdbId={item.movie.tmdbId}
                        title={item.movie.title} 
                        poster_path={item.movie.imgURL ?? ""} 
                    />
                ))}
            </div>

        </div>
    );
}