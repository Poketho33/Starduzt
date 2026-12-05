import 'server-only'

import { notFound } from 'next/navigation';
import { getProfile } from "./getProfile";

import PersonalSelection from './PersonalSelection';
import Favorite from './Favorite';
import WatchList from './WatchList';
import RecentMovies from './RecentMovies';
import MovieCard from '@/components/MovieCard';
import Link from 'next/link';

type Props = {
    params: Promise<{ username: string }>;
}

export default async function UserPage({ params, }: Props) {
    const { username } = await params;
    const name = decodeURIComponent(username);

    const { userProfile } = await getProfile(name);
    if (!userProfile) notFound();
    
    return (
        <div className='flex flex-col gap-6 md:gap-8 items-center xl:items-start pt-4 xl:pt-0'>
            <div className="flex flex-col md:flex-row items-center md:items-end justify-between w-full gap-6">
                <div className="flex flex-row space-x-8 mt-4 text-gray-300">
                    <p className="text-sm md:text-base"><span className="text-3xl lg:text-4xl font-bold">{userProfile.profileMovies.count}</span> {userProfile.profileMovies.count === 1 ? "movie" : "movies"}</p>
                    <p className="text-sm md:text-base"><span className="text-3xl lg:text-4xl font-bold">-</span> series</p>
                </div>
                {userProfile.obsession &&
                    <div className="flex flex-row items-end space-x-4">
                        <div className="">
                            <p className="text-gray-400 text-xs md:text-sm">current obsession</p>
                            <div className="text-sm md:text-base md:text-lg font-bold">{userProfile.obsession.title}</div>
                        </div>
                        <MovieCard movie={userProfile.obsession} size="xxs"/>
                    </div>
                }
            </div>

            {/* personal selection */}
            <div>
                <p className="font-notable pb-4 text-lg md:text-2xl">Personal selection</p>
                <PersonalSelection movies={userProfile.personalSelection ?? []} />
            </div>

            {/* favorites */}
            <div>
                <div className="flex items-center pb-4 font-bold gap-x-10">
                    <p className="font-notable text-lg md:text-2xl">Favorites ({userProfile.profileMovies.favoriteCount})</p>
                    <Link href={`/users/${encodeURIComponent(name)}/movies?select=favorited&order=favoritedAt_desc&page=1`} className="text-gray-400 underline">
                        see all
                    </Link>
                </div>
                <Favorite favoriteMovies={userProfile.profileMovies.favorites ?? []} personalSelection={userProfile.personalSelection ?? []} />
            </div>

            {/* watchlist */}
            <div>
                <div className="flex items-center pb-4 font-bold gap-x-10">
                    <p className="font-notable text-lg md:text-2xl">Watchlist ({userProfile.profileMovies.watchlistCount})</p>
                    <Link href={`/users/${encodeURIComponent(name)}/movies?select=watchlisted&page=1&order=watchlistedAt_desc`} className="text-gray-400 underline">see all</Link>
                </div>
                <WatchList movies={userProfile.profileMovies.watchlist ?? []} />
            </div>
                
            {/* recent movies */}
            <div className="">
                <div className="flex font-bold pb-4 space-x-10">
                    <p className="font-notable pb-4">Recently watched</p>
                    <Link href={`/users/${encodeURIComponent(name)}/movies?select=seen&order=seenAt_desc&page=1`} className="text-gray-400 underline">
                        see all
                    </Link>
                </div>
                <RecentMovies movies={userProfile.profileMovies.seen ?? []} />
            </div>
        </div>
    )
}