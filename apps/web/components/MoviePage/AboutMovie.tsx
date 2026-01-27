import Image from 'next/image';
import type { MovieById } from "../../app/movies/[name]/page";
import Trailers from './Trailers';
import Awards from './Awards';

type MovieTabsProps = {
    movie: MovieById;
};


export default function MovieTabs({ movie }: MovieTabsProps) {
    const logo =
        movie.logos?.find(l => l.iso_639_1 === 'en') ??
        movie.logos?.[0] ??
        null;

    return (

        <div className="">

            <div className="">
                <div className="relative w-full p-8 min-h-[450px] flex justify-center">
                    {movie.poster_path ? (
                        <Image
                            src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                            alt={`${movie.title} poster`}
                            width={300}
                            height={130}
                            style={{ position: "absolute", bottom: "0", left: "0" }}
                        />
                    ) : (
                        <div className="w-[300px] h-full flex items-center justify-center text-gray-400 text-xs select-none absolute top-0 left-0">
                            No Image
                        </div>
                    )}
                    {
                        movie.overview ? (
                            <p className='max-w-[600px] pl-5 pt-5'>{movie.overview}</p>
                        ) : (
                            <p className='max-w-[600px]'>No description for this movie</p>
                        )
                    }
                    {logo && (
                        <Image
                            src={`https://image.tmdb.org/t/p/original${logo.file_path}`}
                            alt={`${movie.title} logo`}
                            width={350}
                            height={100}
                            style={{ position: "absolute", bottom: "30px", right: "30px" }}
                        />
                    )}
                </div>
                <div className="min-h-[200px]" style={{ backgroundColor: movie.colors.vibrant }}>
                    <Trailers movieId={movie.id} />
                </div>

                <div className="min-h-[200px] bg-background">
                    <Awards movieId={movie.id} />
                </div>

                {/* <div className="min-h-[200px]" style={{ backgroundColor: accentColor }}>
                    <Trailers movieId={movie.id} />
                </div> */}

                <div className="min-h-[200px]" style={{ backgroundColor: movie.colors.darkMuted }}>

                </div>
            </div>
        </div>
    )


}