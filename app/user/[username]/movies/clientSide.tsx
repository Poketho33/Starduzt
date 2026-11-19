'use client'

import { trpc } from "@/trpc/client";

import type { Movie } from "@/lib/types/movie";
import type { Rating } from "@/lib/types/movieButtons";

import MovieCard from '@/components/MovieCard';
import { useMemo, useState } from "react";
import { movieSortingOrderTypes, movieSortingSelectTypes } from "@/lib/types/movieSorting";

type Props = {
    username: string;
    initialOrder: movieSortingOrderTypes;
    initialSelect: movieSortingSelectTypes[];
    initialPage: number;
}

type CombinedMovie = {
    movie: Movie;
    rating: Rating;
    seen: boolean;
    favorite: boolean;
};


export default function clientSide({ username, initialOrder, initialSelect, initialPage }: Props) {

    const [order, setOrder] = useState(initialOrder);
    const [select, setSelect] = useState(initialSelect);
    const [page, setPage] = useState(initialPage);

    const { data, error } = trpc.user.getUserProfileMovies.useQuery({ username, page, select, order });

    const movies = useMemo(() => {
        const lists = data?.userProfileMovies.profileMovies;
        if (!lists) return [];

        const map = new Map<number, CombinedMovie>();

        for(const m of lists.seen){
            map.set(m.movie.tmdbId, {
                movie: m.movie,
                rating: m.rating,
                seen: true,
                favorite: m.favoritedAt
            })
        }

        for(const m of lists.favorites){
            const existing = map.get(m.movie.tmdbId);
            if(existing) continue;

            map.set(m.movie.tmdbId, {
                movie: m.movie,
                rating: m.rating,
                seen: false,
                favorite: true
            })
        }

        return [...map.values()];
    }, [data]);
    
    if (!data) return null;

    return (
        <div className='flex flex-col space-y-8 items-center xl:items-start pt-4 xl:pt-20'>
            <div className="bg-gray-500 w-full h-[2px] min-w-[750px]"></div>
            <div className="flex flex-wrap gap-4">
                {movies.map((item) => 
                    <div key={item.movie.tmdbId}>
                        <MovieCard movie={item.movie} size="sm" />

                        <div className="flex flex-row items-center justify-start mt-2 pl-1">
                            {item.favorite &&
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height={15 / 55 * 52} viewBox="-2 -2 60 58"
                                    className="fill-gray-400"
                                >
                                    <path
                                        d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                                    />
                                </svg>
                            }
                            {item.rating === "liked" &&
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                                    className="fill-gray-400"
                                >
                                    <path
                                        d="M13.3323 9.26598L13.995 5.22142L13.9047 3.24752C13.9047 2.8 13.5 2.3 12.8126 2.11093L12.6676 2.06435C12.3 1.95 11.9 1.99 11.6742 2.13239C11.35 2.28 11.1 2.55 10.9938 2.94989L10.5181 4.78374C10.3 5.6 10.1 6.1 9.86195 6.46262C9.3 7.4 8.7 7.9 8.13688 8.43769L6.69814 9.67749C6.25 10.06 6.07 10.6 6.12561 11.0844L6.93777 20.4771C7 21.3 7.75 22 8.59635 22H13.245C16.726 22 19.697 19.574 20.2696 16.265L20.9752 12.1852C21.15 11.166 20.368 10.2342 19.3348 10.2342H14.1537C13.6 10.2342 13.2 9.8 13.3323 9.26598Z M3 10.2342L3 21.5127L3.9716 21.4707Z"
                                    />
                                </svg>
                            }
                            {item.rating === "disliked" &&
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                                    className="fill-gray-400"
                                >
                                    <path
                                        d="M13.3323 14.734L13.995 18.7786L13.9047 20.7525C13.9047 21.2 13.5 21.7 12.8126 21.8891L12.6676 21.9356C12.3 22.05 11.9 22.01 11.6742 21.8676C11.35 21.72 11.1 21.45 10.9938 21.0501L10.5181 19.2163C10.3 18.4 10.1 17.9 9.86195 17.5374C9.3 16.6 8.7 16.1 8.13688 15.5623L6.69814 14.3225C6.25 13.94 6.07 13.4 6.12561 12.9156L6.93777 3.5229C7 2.7 7.75 2 8.59635 2H13.245C16.726 2 19.697 4.426 20.2696 7.735L20.9752 11.8148C21.15 12.834 20.368 13.7658 19.3348 13.7658H14.1537C13.6 13.7658 13.2 14.2 13.3323 14.734Z M3 13.7658L3 2.4873L3.9716 2.5293Z"
                                    />
                                </svg>
                            }
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}