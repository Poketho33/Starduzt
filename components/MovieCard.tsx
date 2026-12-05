import Image from 'next/image';
import Link from 'next/link';

import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';
import { Movie } from '@/lib/types/movie';

const size = ["xxs", "xs", "sm", "md", "lg"] as const;
export type sizeTypes = (typeof size)[number];

const sizeClasses: Record<sizeTypes, string> = {
    xxs: "w-10 md:w-15",
    xs: "w-[90px]",
    sm: "w-[120px]",
    md: "w-25 md:w-30 lg:w-45",
    lg: "w-[240px]",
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