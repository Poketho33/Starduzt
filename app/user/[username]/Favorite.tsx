
import MovieCard from "@/components/MovieCard";

type MovieTabsProps = {
  movies: Array<{
    movie: {
      tmdbId: number;
      title: string;
      imgURL?: string | null;
    };
  }>;
};

export default function Favorite({ movies }: MovieTabsProps) {

    return (
        <div className="">
            <p className="font-bold pb-4">Favorites</p>
            <div className="flex flex-row space-x-4">
                {movies.slice(0, 5).map((item, index) => (
                    <MovieCard 
                        key={index}
                        tmdbId={item.movie.tmdbId}
                        title={item.movie.title} 
                        poster_path={item.movie.imgURL ?? ""} 
                    />
                ))}
            </div>

        </div>
    );
}