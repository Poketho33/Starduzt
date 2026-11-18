import Image from 'next/image';
import type { MovieLogoPartial } from "@/lib/types/movie";
import { use } from 'react';

type MovieTabsProps = {
    movieLogoPromise: Promise<MovieLogoPartial | null>;
    movieTitle: string;
};


export default function Logo({ movieLogoPromise, movieTitle }: MovieTabsProps) {
    const logo = use(movieLogoPromise);

    return (
        <>
            {logo && (
                <Image
                    src={`https://image.tmdb.org/t/p/w400${logo.file_path}`}
                    alt={`${movieTitle} logo`}
                    width={350}
                    height={100}
                    className="absolute right-[30px] bottom-[30px]"
                    unoptimized
                />
            )}
        </>
    )
}