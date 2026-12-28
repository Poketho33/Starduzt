import 'server-only'

import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getProfile } from "./getProfile";
import { HydrateClient, getQueryClient, trpc } from '@/trpc/server';
import { connection } from 'next/server';

import Activities from './Activities';
import EditButton from './EditButton';
import FollowButton from './FollowButton';
import Link from 'next/link';

type paramsType = {
    usernamePromise: Promise<{ username: string }>;
};

export default async function Sidebar({ usernamePromise }: paramsType) {
    await connection();

    const { username } = await usernamePromise;
    const name = decodeURIComponent(username);

    const profile = await getProfile(name);
  
    if (!profile.userProfile) notFound();
    
    const queryClient = getQueryClient();
    queryClient.setQueryData(
        trpc.user.getUserProfile.queryKey({ username: profile.userProfile.username }),
        profile,
    );

    return (
        <div className="shrink-0 xl:max-w-60 2xl:max-w-65 w-full">
            <div className='flex flex-row xl:flex-col justify-between items-center xl:items-start space-x-10 w-full'>
                <div className='w-full'>
                    <div className='flex flex-row xl:flex-col items-center xl:items-start gap-6 xl:gap-0 pb-2 xl:pb-0'>
                        <div className='relative w-30 xl:w-full aspect-square'>
                            {profile.userProfile.image &&
                                <Image
                                    src={profile.userProfile.image}
                                    fill
                                    sizes="(max-width: 1279px) 120px, (max-width: 1535px) 240px, 260px"
                                    alt="user profile icon"
                                    className='rounded-full object-cover'
                                    unoptimized
                                    priority
                                />
                            }
                        </div>
                        <div className="">
                            <p className="font-bold text-lg md:text-xl xl:mt-6">{profile.userProfile.username}</p>
                            <p className="text-xs md:text-sm whitespace-pre-wrap max-w-70">{profile.userProfile.bio}</p>
                        </div>
                    </div>

                    <EditButton userId={profile.userProfile.userId} />
                    <FollowButton userId={profile.userProfile.userId} />

                    <div className="flex flex-row space-x-1 my-4 text-gray-300">
                        <Link href={`/users/${username}/followers`} className="text-sm hover:text-secondary transition-text duration-150">{profile.userProfile.followers} {profile.userProfile.followers === 1 ? "follower" : "followers"}</Link>
                        <p className="">⋅</p>
                        <Link href={`/users/${username}/following`} className="text-sm hover:text-secondary transition-text duration-150">{profile.userProfile.following} following</Link>
                    </div>                    
                </div>

                <p className="hidden lg:block font-mono text-sm leading-tight whitespace-pre-wrap break-words">
                    {profile.userProfile.mood}
                </p>
            </div>


            <div className="xl:mt-12">
                <p className="text-sm font-semibold">Recent Activity</p>
                <HydrateClient>
                    <Activities username={profile.userProfile.username} />
                </HydrateClient>
            </div>
        </div>
    )
}