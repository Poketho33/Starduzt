'use client'

import type { MovieById } from "./page";
import { trpc } from '@/trpc/client'

type MovieTabsProps = {
    movie: MovieById;
};

export default function Availability({ movie }: MovieTabsProps) {
    const { data, isLoading } = trpc.tmdb.getAvailability.useQuery(
        { query: movie.id },
        { enabled: !!movie.id }
    );

    if (isLoading) return <p className="">Loading...</p>


    return (
        <div>
            <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      );
}