"use client"

// import Link from 'next/link';

import { PersonalSelectionSeries } from './PersonalSelection';
// import Favorite from './Favorite';
// import WatchList from './WatchList';
// import RecentMovies from './RecentMovies';
import { Series } from '@/lib/types/series';

type Props = {
    username: string;
    userProfile: {
    personalSelectionSeries: ({
        order: number;
        series: Series;
    })[];
    // profileMovies: {
    //     favorites: ({
    //         rating: number | null;
    //         seenCount: number;
    //         movie: Movie;
    //     })[];
    //     watchlist: ({
    //         movie: Movie;
    //     })[];
    //     seen: ({
    //         favoritedAt: boolean;
    //         rating: number | null;
    //         seenCount: number;
    //         movie: Movie;
    //     })[];
    //     favoriteCount: number;
    //     watchlistCount: number;
    // };
}
}

export default function SeriesData({ username, userProfile }: Props) {
    
    return (
        <div className='flex flex-col gap-6 md:gap-8 items-center xl:items-start'>

            {/* personal selection */}
            <div>
                <p className="font-notable pb-4 text-lg md:text-2xl">Personal selection</p>
                <PersonalSelectionSeries series={userProfile.personalSelectionSeries ?? []} />
            </div>

        </div>
    )
}