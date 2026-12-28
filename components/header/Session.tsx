"use client"

import { authClient } from "@/lib/auth/client";
import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

import { ProfileSVG, SettingsSVG, SignOutSVG } from "../commonSVG";

export default function Session(){
    const trpc = useTRPC();

    const { data: session, isPending } = authClient.useSession();
    const { data: profile, isLoading } = useQuery(trpc.user.getUser.queryOptions(
        undefined,
        { enabled: !!session?.user?.id }
    ));

    // profile items
    const profileItemsPopoverRef = useRef<HTMLDivElement | null>(null);
    const [showProfileItems, setShowProfileItems] = useState(false);

    const loading = isPending || isLoading;

    if(loading) return (
        <div className="size-12 bg-gray-700 animate-pulse rounded-full"></div>
    )

    if (!session?.user?.id || !profile) return (
        <Link href="/login" className=" border border-foreground text-sm md:text-base text-foreground px-2 md:px-3 py-2 rounded-xl hover:bg-tertiary transition-all duration-300">
            Sign In
        </Link>
    );

    return (
        <>
            <button popoverTarget="headerProfileItemsPopover" type="button" 
                className='relative min-w-10 size-10 md:min-w-12 md:size-12 rounded-full overflow-hidden [anchor-name:--anchor-header-profile]'
            >
                {profile.image ?
                    <Image
                        src={profile.image}
                        fill
                        alt="user profile icon"
                        // className='rounded-full'
                        unoptimized
                    />
                :
                    <div className="size-full bg-gray-700 text-gray-400 text-xs rounded-full">
                        No avatar
                    </div>
                }
            </button>

            {/* Profile items popover */}
            <div className="min-w-50 py-2 p-1 rounded-xl bg-background border-2 border-gray-600 pointer-events-auto
                [position-anchor:--anchor-header-profile] [position-area:block-end_span-inline-end] [position-try-fallbacks:flip-block,flip-inline] inset-auto m-0 mt-0.5" 
                popover="auto" id="headerProfileItemsPopover" ref={profileItemsPopoverRef} onToggle={(e) => setShowProfileItems(e.newState === "open")}
            >
                {showProfileItems && (
                    <div className="text-foreground flex flex-col items-start text-sm">
                    <Link href={`/users/${encodeURIComponent(profile.username)}`} 
                        onClick={() => profileItemsPopoverRef.current?.hidePopover()}
                        className='w-full px-2 py-1.5 flex flex-row justify-items-center items-center space-x-2 hover:bg-white/10 transition-colors duration-150 rounded-md' 
                    >
                        <div className="size-4 stroke-foreground stroke-[1.2] fill-none">
                        <ProfileSVG />
                        </div>
                        <p>
                        Profile
                        </p>
                    </Link>

                    <Link href="/settings" 
                        onClick={() => profileItemsPopoverRef.current?.hidePopover()} 
                        className='w-full px-2 py-1.5 flex flex-row justify-items-center items-center space-x-2 hover:bg-white/10 transition-colors duration-150 rounded-md'
                    >
                        <div className='size-4 fill-foreground'>
                        <SettingsSVG />
                        </div>
                    
                        <p>Settings</p>
                    </Link>

                    <button onClick={() => {authClient.signOut(); profileItemsPopoverRef.current?.hidePopover();}} 
                        className='w-full px-2 py-1.5 flex flex-row justify-items-center items-center space-x-2 hover:bg-white/10 transition-colors duration-150 rounded-md'
                    >
                        <div className='size-4 stroke-foreground fill-none stroke-[15]'>
                        <SignOutSVG />
                        </div>

                        <p>Sign out</p>
                    </button>
                    </div>
                )}
            </div>
        </>
    )
}