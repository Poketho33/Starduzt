import Image from 'next/image';
import Link from 'next/link';

import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';

type MovieTabsProps = {
    tmdbId: number;
    title: string;
    poster_path: string | null;
};

export default function MovieCard({ tmdbId, title, poster_path }: MovieTabsProps) {
    const movieLink = slugifyMovie(title, tmdbId);

    return (
        <Link href={`/movies/${movieLink}`}>
            {poster_path ? (
                <div className="w-[180px] h-[250px] rounded-md relative">
                    <Image
                        src={`https://image.tmdb.org/t/p/w300${poster_path}`}
                        alt={`${title} poster`}
                        fill
                        className='rounded-md'
                    />
                </div>
            ) : (
                <div className="w-[180px] h-[250px] rounded-md flex items-center justify-center bg-gray-800 text-gray-400 text-xs select-none">
                    No Image
                </div>
            )}
            {/* <p className="max-w-[180px] line-clamp-1 text-sm">{title}</p> */}
        </Link>
    );
}