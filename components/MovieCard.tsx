import Image from 'next/image';
import Link from 'next/link';

import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';
import { Movie } from '@/lib/types/movie';
import { HeartSVG, IconsListSVG } from './commonSVG';
import { CornerCounter } from './counterSVG';
import { imageLoaderPoster } from '@/lib/tmdb/imageLoader';

const size = ["xxs", "xs", "sm", "md", "lg"] as const;
export type sizeTypes = (typeof size)[number];

const sizeClasses: Record<sizeTypes, string> = {
    xxs: "min-w-10 w-10 md:min-w-15 md:w-15",
    xs: "w-[90px]",
    sm: "min-w-0 w-18 sm:min-w-33 sm:w-33 md:min-w-28 md:w-28 lg:min-w-35 lg:w-35 xl:w-33 xl:min-w-33 2xl:min-w-40 2xl:w-40",
    md: "min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45",
    lg: "w-[240px]",
};

const imageSizes: Record<sizeTypes, string> = {
    xxs: "(max-width: 767px) 40px, 60px",
    xs: "90px",
    sm: "120px",
    md: "(max-width: 767px) 100px, (max-width: 1023px) 120px, (max-width: 1535px) 160px, 180px",
    lg: "240px",
};

type MovieCardProps = {
    movie: Movie;
    size?: sizeTypes;
};

export default function MovieCard({ movie, size = "md" }: MovieCardProps) {
    const movieLink = slugifyMovie(movie.title, movie.tmdbId);

    return (
        <Link href={`/movies/${movieLink}`} className={`${sizeClasses[size]} aspect-2/3 rounded-md overflow-hidden relative block`}>
            {movie.imgURL ? (
                <Image
                    loader={imageLoaderPoster}
                    src={movie.imgURL}
                    alt={`${movie.title} poster`}
                    fill
                    sizes={`${imageSizes[size]}`}
                    className='object-cover'
                />
            ) : (
                <div className="size-full p-2 flex text-center items-center justify-center bg-gray-900 text-gray-400 text-xs select-none">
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

const extendedSizeClasses: Record<sizeTypes, string> = {
    xxs: "min-w-10 w-10 md:min-w-15 md:w-15",
    xs: "w-[90px]",
    sm: "size-2 sm:size-3 md:size-4",
    md: "size-3 sm:size-4 md:size-5",
    lg: "w-[240px]",
};
const extendedIconListClasses: Record<sizeTypes, string> = {
    xxs: "min-w-10 w-10 md:min-w-15 md:w-15",
    xs: "w-[90px]",
    sm: "h-2 sm:h-3 md:h-4",
    md: "h-3 sm:h-4 md:h-5",
    lg: "w-[240px]",
};

export function ExtendedMovieCard({ movie, size = "md", favorited = false, rating = 0, seenCount = 0 }: ExtendedMovieCardProps){

    return (
        <div>
            <MovieCard 
                movie={movie}
                size={size}
            />
            <div className="flex flex-row items-center justify-start mt-1 pl-1 gap-1 lg:gap-2">
                {favorited &&
                    <div className={`${extendedSizeClasses[size]} fill-gray-400`}>
                        <HeartSVG />
                    </div>
                }
                {rating > 0 &&
                    <div className={`inline-flex ${extendedIconListClasses[size]} select-none items-center`}>
                        <IconsListSVG rating={rating} size={size} />
                    </div>
                }
                {seenCount > 1 &&
                    <div className={`${extendedSizeClasses[size]} relative`}>
                        <div className='fill-gray-700 stroke-gray-400'>
                            <CornerCounter count={seenCount}/>
                        </div>
                        <span className="absolute inset-0 grid place-items-center text-[0.46rem] md:text-xs font-semibold">
                            {seenCount}
                        </span>
                    </div>
                }

            </div>
        </div>
    )
}