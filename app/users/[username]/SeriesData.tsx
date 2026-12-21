"use client"

import Link from 'next/link';
// import Link from 'next/link';

import { PersonalSelectionSeries } from './PersonalSelection';
import Favorite from './Favorite';
import WatchList from './WatchList';
import RecentMovies from './RecentMovies';
import { Series } from '@/lib/types/series';

type Props = {
    username: string;
    userProfile: {
        personalSelectionSeries: ({
            order: number;
            series: Series;
        })[];
        profileSeries: {
            favorites: ({
                rating: number | null;
                seenCount: number;
                series: Series;
            })[];
            watchlist: ({
                series: Series;
            })[];
            seen: ({
                favoritedAt: boolean;
                rating: number | null;
                seenCount: number;
                series: Series;
            })[];
            favoriteCount: number;
            watchlistCount: number;
        };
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

            {/* favorites */}
            <div>
                <div className="flex items-center pb-4 font-bold gap-x-10">
                    <p className="font-notable text-lg md:text-2xl">Favorites ({userProfile.profileSeries.favoriteCount})</p>
                    <Link href={`/users/${encodeURIComponent(username)}/movies?select=favorited&order=favoritedAt_desc&page=1`} className="text-gray-400 underline">
                        see all
                    </Link>
                </div>
                <Favorite mediaType="series" media={userProfile.profileSeries.favorites ?? []} />
            </div>

            {/* watchlist */}
            {/* <div>
                <div className="flex items-center pb-4 font-bold gap-x-10">
                    <p className="font-notable text-lg md:text-2xl">Watchlist ({userProfile.profileSeries.watchlistCount})</p>
                    <Link href={`/users/${encodeURIComponent(username)}/movies?select=watchlisted&page=1&order=watchlistedAt_desc`} className="text-gray-400 underline">see all</Link>
                </div>
                <WatchList movies={userProfile.profileSeries.watchlist ?? []} />
            </div> */}
                
            {/* recent movies */}
            {/* <div className="">
                <div className="flex items-center pb-4 font-bold gap-x-10">
                    <p className="font-notable text-lg md:text-2xl">Recently watched</p>
                    <Link href={`/users/${encodeURIComponent(username)}/movies?select=seen&order=seenAt_desc&page=1`} className="text-gray-400 underline">see all</Link>
                </div>
                <RecentMovies movies={userProfile.profileSeries.seen ?? []} />
            </div> */}
        </div>
    )
}