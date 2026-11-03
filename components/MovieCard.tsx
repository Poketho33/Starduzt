import Image from 'next/image';
import Link from 'next/link';

import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';
import { Movie } from '@/lib/types/movie';

const size = ["xxs", "xs", "sm", "md", "lg"] as const;
export type sizeTypes = (typeof size)[number];

const sizeClasses: Record<sizeTypes, string> = {
    xxs: "w-[60px] h-[83px]",
    xs: "w-[90px] h-[125px]",
    sm: "w-[120px] h-[167px]",
    md: "w-[100px] h-[150px] md:w-[120px] md:h-[167px] lg:w-[180px] lg:h-[250px]",
    lg: "w-[240px] h-[333px]",
};

const imageSizes: Record<sizeTypes, string> = {
    xxs: "60px",
    xs: "90px",
    sm: "120px",
    md: "180px",
    lg: "240px",
};

type MovieTabsProps = {
    movie: Movie;
    size?: sizeTypes;
};

export default function MovieCard({ movie, size = "md" }: MovieTabsProps) {
    const movieLink = slugifyMovie(movie.title, movie.tmdbId);

    return (
        <Link href={`/movies/${movieLink}`}>
            {movie.imgURL ? (
                <div className={`${sizeClasses[size]} rounded-md relative`}>
                    <Image
                        src={`https://image.tmdb.org/t/p/w300${movie.imgURL}`}
                        alt={`${movie.title} poster`}
                        fill
                        sizes={`${imageSizes[size]}`}
                        className='rounded-md'
                        unoptimized
                    />
                </div>
            ) : (
                <div className={`${sizeClasses[size]} rounded-md flex items-center justify-center bg-gray-800 text-gray-400 text-xs select-none`}>
                    No Image
                </div>
            )}
        </Link>
    );
}