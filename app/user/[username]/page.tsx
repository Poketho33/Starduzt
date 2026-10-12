import 'server-only'

import Image from 'next/image';
import { cache } from "react";
import { trpc } from "@/trpc/server";
import { TRPCError } from "@trpc/server";
import { notFound } from 'next/navigation';

import PersonalSelection from './PersonalSelection';
import Favorite from './Favorite';
import WatchList from './WatchList';
import RecentMovies from './RecentMovies';
import Activities from './Activities';
import EditButton from './EditButton';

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

    const { userProfile, activities } = await getProfile(name);
    if (!userProfile) notFound();
    
    return (
        <div className="pt-[130px] pb-[75px] px-[50px] 2xl:px-[100px] space-x-[50px] 2xl:space-x-[100px] flex xl:flex-row flex-col items-center xl:items-start">
            {/* Left side items */}
            <div className="xl:max-w-[250px]">
                <div className='flex flex-row xl:flex-col items-center xl:items-start gap-8 xl:gap-0'>
                    <div className='relative w-[125px] xl:w-full aspect-square'>
                        {userProfile.image &&
                            <Image
                                src={userProfile.image}
                                fill
                                objectFit='cover'
                                alt="user profile icon"
                                className='rounded-full'
                            />
                        }
                    </div>
                    <p className="font-bold text-xl mt-6">{userProfile.username}</p>
                </div>
                <div className="text-sm whitespace-pre-wrap">{userProfile.bio}</div>

                <EditButton userId={userProfile.userId} />

                <div className="flex flex-row space-x-1 my-4 text-gray-300">
                    <p className="text-sm">1 follower</p>
                    <p className="">⋅</p>
                    <p className="text-sm">1 following</p>
                </div>

                <div className="max-w-[250px] font-mono text-xs 2xl:text-sm leading-tight">
                    {userProfile.mood}
                </div>

                <div className="mt-12">
                    <p className="text-sm font-semibold">Recent Activity</p>
                    <Activities username={userProfile.username} activities={activities} />
                </div>
            </div>

            {/* Right side items */}
            <div className="flex flex-col space-y-8 w-full">
                <div className="flex flex-row justify-between items-end">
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
                            {userProfile.obsession.imgURL &&
                                <Image
                                    src={`https://image.tmdb.org/t/p/w300${userProfile.obsession.imgURL}`}
                                    alt={`${userProfile.obsession.title} poster`}
                                    width={55}
                                    height={55}
                                    className='rounded-md'
                                />
                            }
                        </div>
                    }
                </div>

                <PersonalSelection movies={userProfile.personalSelection ?? []} />
                <Favorite favoriteMovies={userProfile.profileMovies.favorites ?? []} personalSelection={userProfile.personalSelection ?? []} />
                <WatchList movies={userProfile.profileMovies.watchlist ?? []} />
                <RecentMovies movies={userProfile.profileMovies.seen ?? []}/>

            </div>

            <div className="">

            </div>
        </div>
    )
}