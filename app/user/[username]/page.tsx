import 'server-only'

import Image from 'next/image';
import Link from 'next/link';

import { trpc } from '@/trpc/server';
import { notFound } from 'next/navigation';
import { auth } from '@/lib/auth';
import { headers } from "next/headers";

import PersonalSelection from './PersonalSelection';
import Favorite from './Favorite';
import WatchList from './WatchList';
import RecentActivity from './RecentActivity';

type paramsType = Promise<{ username: string }>;

export default async function UserPage({
    params,
}: {
    params: paramsType;
}) {
    const { username } = await params;

    const profileData = await trpc.user.getUserProfile({ username });

    if (!profileData || !profileData.userProfile) {
        notFound();
    }

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    const { userProfile } = profileData;
    
    return (
        <div className="pt-[150px] px-[125px] flex flex-row justify-between">
            {/* Left side items */}
            <div className="max-w-[250px]">
                {userProfile.image &&
                    <Image
                        src={userProfile.image}
                        width={250}
                        height={250}
                        alt="user profile icon"
                        className='rounded-full'
                    />
                }
                <p className="font-bold text-xl mt-6">{userProfile.name}</p>
                <div className="text-sm whitespace-pre-wrap">
                    {userProfile.profile?.bio}
                </div>

                {session?.user?.id === userProfile.id &&
                    <Link href="/settings" className="block text-center bg-gray-700 mt-4 w-full py-2 rounded-xl text-sm">Edit profile</Link>
                }

                <div className="flex flex-row space-x-1 my-4 text-gray-300">
                    <p className="text-sm">1 follower</p>
                    <p className="">⋅</p>
                    <p className="text-sm">1 following</p>
                </div>

                <div className="w-[250px] font-mono text-sm leading-tight whitespace-pre-wrap">
                    {userProfile.profile?.mood}
                </div>

                <div className="mt-12">
                    <p className="text-sm font-semibold">Recent Activity</p>
                    <p className="text-sm">coming soon...</p>
                </div>
            </div>

            {/* Right side items */}
            <div className="flex flex-col space-y-8">
                <div className="flex flex-row justify-between items-end">
                    <div className="flex flex-row space-x-8 mt-4 text-gray-300">
                        <p className=""><span className="text-4xl font-bold">218</span> movies</p>
                        <p className=""><span className="text-4xl font-bold">100</span> series</p>
                    </div>
                    {userProfile.profile?.obsession &&
                        <div className="flex flex-row items-end space-x-4">
                            <div className="">
                                <p className="text-gray-400 text-sm">current obsession</p>
                                <div className="text-lg font-bold">{userProfile.profile.obsession.title}</div>
                            </div>
                            {userProfile.profile.obsession.imgURL &&
                                <Image
                                    src={`https://image.tmdb.org/t/p/w300${userProfile.profile.obsession.imgURL}`}
                                    alt={`${userProfile.profile.obsession.title} poster`}
                                    width={55}
                                    height={55}
                                    className='rounded-md'
                                />
                            }
                        </div>
                    }
                </div>

                <PersonalSelection movies={userProfile.profile?.personalSelection ?? []} />
                <Favorite movies={userProfile.profile?.favoriteMovies ?? []} />
                <WatchList movies={userProfile.profile?.watchList ?? []} />
                <RecentActivity movies={[]}/>

            </div>

            <div className="">

            </div>
        </div>
    )
}