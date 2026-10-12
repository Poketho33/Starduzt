import 'server-only'

import { cache } from "react";
import { trpc } from "@/trpc/server";
import { TRPCError } from "@trpc/server";
import { notFound } from 'next/navigation';

import PersonalSelection from './PersonalSelection';
import Favorite from './Favorite';
import WatchList from './WatchList';
import RecentMovies from './RecentMovies';
import MovieCard from '@/components/MovieCard';

const getProfile = cache(async (username: string) => {
    try {
        return (await  trpc.user.getUserProfile({ username }));
    } catch (e) {
        if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
        throw e;
    }
});

type paramsType = Promise<{ username: string }>;

export default async function UserPage({
    params,
}: {
    params: paramsType;
}) {
    const { username } = await params;
    const name = decodeURIComponent(username);

    const { userProfile } = await getProfile(name);
    if (!userProfile) notFound();
    
    return (
        <div className='flex flex-col space-y-8 items-center xl:items-start pt-4 xl:pt-0'>
            <div className="flex flex-row justify-between items-end w-full">
                <div className="flex flex-row space-x-8 mt-4 text-gray-300">
                    <p className=""><span className="text-4xl font-bold">{userProfile.profileMovies.count}</span> {userProfile.profileMovies.count === 1 ? "movie" : "movies"}</p>
                    <p className=""><span className="text-4xl font-bold">0</span> series</p>
                </div>
                {userProfile.obsession &&
                    <div className="flex flex-row items-end space-x-4">
                        <div className="">
                            <p className="text-gray-400 text-sm">current obsession</p>
                            <div className="text-lg font-bold">{userProfile.obsession.title}</div>
                        </div>
                        <MovieCard movie={userProfile.obsession} size="xxs"/>
                    </div>
                }
            </div>

            <PersonalSelection movies={userProfile.personalSelection ?? []} />
            <Favorite favoriteMovies={userProfile.profileMovies.favorites ?? []} personalSelection={userProfile.personalSelection ?? []} />
            <WatchList movies={userProfile.profileMovies.watchlist ?? []} />
            <RecentMovies movies={userProfile.profileMovies.seen ?? []}/>
        </div>
    )
}