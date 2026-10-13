import 'server-only'

import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { getProfile } from "./getProfile";

import Activities from './Activities';
import EditButton from './EditButton';

type paramsType = Promise<{ username: string }>;

export default async function UserLayout({
    params,
    children
}: {
    params: paramsType;
    children: ReactNode;
}) {
    const { username } = await params;
    const name = decodeURIComponent(username);

    const { userProfile, activities } = await getProfile(name);
    if (!userProfile) notFound();
    
    return (
        <div className="w-full pt-[130px] pb-[75px] px-[50px] md:px-[75px] 2xl:space-x-20 xl:space-x-12 flex xl:flex-row flex-col items-center xl:items-start xl:justify-center">
            {/* Left side items */}
            <div className="xl:max-w-[275px] w-full">
                <div className='flex flex-row xl:flex-col justify-between items-center xl:items-start space-x-10 w-full'>
                    <div className='w-full'>
                        <div className='flex flex-row xl:flex-col items-center xl:items-start gap-6 xl:gap-0 pb-2 xl:pb-0'>
                            <div className='relative w-[125px] xl:w-full aspect-square'>
                                {userProfile.image &&
                                    <Image
                                        src={userProfile.image}
                                        fill
                                        alt="user profile icon"
                                        className='rounded-full object-cover'
                                    />
                                }
                            </div>
                            <p className="font-bold text-xl xl:mt-6">{userProfile.username}</p>
                        </div>
                        <div className="text-sm whitespace-pre-wrap">{userProfile.bio}</div>

                        <EditButton userId={userProfile.userId} />

                        <div className="flex flex-row space-x-1 my-4 text-gray-300">
                            <p className="text-sm">1 follower</p>
                            <p className="">⋅</p>
                            <p className="text-sm">1 following</p>
                        </div>                    
                    </div>

                    <div className="min-w-[250px] font-mono text-sm leading-tight whitespace-pre-wrap break-words">
                        {userProfile.mood}
                    </div>
                </div>


                <div className="xl:mt-12">
                    <p className="text-sm font-semibold">Recent Activity</p>
                    <Activities username={userProfile.username} activities={activities} />
                </div>
            </div>

            {/* Right side items */}
            <>
                {children}
            </>
        </div>
    )
}