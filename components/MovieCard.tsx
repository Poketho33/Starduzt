import Image from 'next/image';
import Link from 'next/link';

import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';
import { Movie } from '@/lib/types/movie';
import { HeartSVG, IconsListSVG, IconSVG } from './commonSVG';
import { CornerCounter } from './counterSVG';

const size = ["xxs", "xs", "sm", "md", "lg"] as const;
export type sizeTypes = (typeof size)[number];

const sizeClasses: Record<sizeTypes, string> = {
    xxs: "w-10 md:w-15",
    xs: "w-[90px]",
    sm: "w-[120px]",
    md: "w-25 md:w-30 lg:w-40 2xl:w-45",
    lg: "w-[240px]",
};

const imageSizes: Record<sizeTypes, string> = {
    xxs: "60px",
    xs: "90px",
    sm: "120px",
    md: "180px",
    lg: "240px",
};

type MovieCardProps = {
    movie: Movie;
    size?: sizeTypes;
};

export default function MovieCard({ movie, size = "md" }: MovieCardProps) {
    const movieLink = slugifyMovie(movie.title, movie.tmdbId);

    return (
        <Link href={`/movies/${movieLink}`}>
            {movie.imgURL ? (
                <div className={`${sizeClasses[size]} aspect-2/3 rounded-md overflow-hidden relative`}>
                    <Image
                        src={`https://image.tmdb.org/t/p/w300${movie.imgURL}`}
                        alt={`${movie.title} poster`}
                        fill
                        sizes={`${imageSizes[size]}`}
                        className=''
                        unoptimized
                    />
                </div>
            ) : (
                <div className={`${sizeClasses[size]} aspect-2/3 p-2 rounded-md flex text-center items-center justify-center bg-gray-900 text-gray-400 text-xs select-none`}>
                    {movie.title} (No Image)
                </div>
            )}
        </Link>
    );
}


type ExtendedMovieCardProps = MovieCardProps & {
    favorited?: boolean;
    rating?: number;
    seenCount?: number;
}

export function ExtendedMovieCard({ movie, size = "md", favorited = false, rating = 0, seenCount = 0 }: ExtendedMovieCardProps){

    return (
        <div>
            <MovieCard 
                movie={movie}
                size={size}
            />
            <div className="flex flex-row items-center justify-start mt-1 pl-1 gap-2">
                {favorited &&
                    <div className="size-4 md:size-5 fill-gray-400">
                        <HeartSVG />
                    </div>
                }
                {rating > 0 &&
                    <div className="inline-flex h-4 md:h-5 select-none items-center">
                        <IconsListSVG rating={rating} />
                    </div>
                }
                {seenCount > 1 &&
                    <div className="size-5 relative">
                        <div className='fill-gray-700'>
                            <CornerCounter count={seenCount}/>
                        </div>
                        <span className="absolute inset-0 grid place-items-center text-xs font-bold">
                            {seenCount}
                        </span>
                    </div>
                }

            </div>
        </div>
    )
}