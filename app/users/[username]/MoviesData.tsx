"use client"

import Link from 'next/link';

import type { Movie } from '@/lib/types/movie';

import PersonalSelection from './PersonalSelection';
import Favorite from './Favorite';
import WatchList from './WatchList';
import RecentMovies from './RecentMovies';

type Props = {
    username: string;
    userProfile: {
        personalSelection: ({
            order: number;
            movie: Movie;
        })[];
        profileMovies: {
            favorites: ({
                rating: number | null;
                seenCount: number;
                movie: Movie;
            })[];
            watchlist: ({
                movie: Movie;
            })[];
            seen: ({
                favoritedAt: boolean;
                rating: number | null;
                seenCount: number;
                movie: Movie;
            })[];
            favoriteCount: number;
            watchlistCount: number;
        };
    }
}

export default function MoviesData({ username, userProfile }: Props) {
    
    return (
        <div className='flex flex-col gap-6 md:gap-8 items-start'>

            {/* personal selection */}
            <div>
                <p className="font-notable pb-4 text-lg md:text-2xl">Personal selection</p>
                <PersonalSelection mediaItemType="movie" media={userProfile.personalSelection ?? []} />
            </div>

            {/* favorites */}
            <div>
                <div className="flex items-center pb-4 font-bold gap-x-10">
                    <p className="font-notable text-lg md:text-2xl">Favorites ({userProfile.profileMovies.favoriteCount})</p>
                    <Link href={`/users/${encodeURIComponent(username)}/movies?select=favorited&order=favoritedAt_desc&page=1`} className="text-gray-400 underline">
                        see all
                    </Link>
                </div>
                <Favorite mediaType="movie" media={userProfile.profileMovies.favorites ?? []} />
            </div>

            {/* watchlist */}
            <div>
                <div className="flex items-center pb-4 font-bold gap-x-10">
                    <p className="font-notable text-lg md:text-2xl">Watchlist ({userProfile.profileMovies.watchlistCount})</p>
                    <Link href={`/users/${encodeURIComponent(username)}/movies?select=watchlisted&page=1&order=watchlistedAt_desc`} className="text-gray-400 underline">see all</Link>
                </div>
                <WatchList mediaType="movie" media={userProfile.profileMovies.watchlist ?? []} />
            </div>
                
            {/* recent movies */}
            <div className="">
                <div className="flex items-center pb-4 font-bold gap-x-10">
                    <p className="font-notable text-lg md:text-2xl">Recently watched</p>
                    <Link href={`/users/${encodeURIComponent(username)}/movies?select=seen&order=seenAt_desc&page=1`} className="text-gray-400 underline">see all</Link>
                </div>
                <RecentMovies mediaType="movie" media={userProfile.profileMovies.seen ?? []} />
            </div>
        </div>
    )
}