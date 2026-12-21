import 'server-only'

import { Suspense } from 'react';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { getProfile } from './getProfile';

import Sidebar from './Sidebar';
import SidebarSkeleton from './SidebarSkeleton';

type Props = {
    params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props, ): Promise<Metadata> {
    const { username } = await params;
    const name = decodeURIComponent(username);

    const { userProfile } = await getProfile(name);

    if(!userProfile?.username) return { title: "User not found", robots: { index: false } };

    const profileName = userProfile.username;
    const description = userProfile.bio?.trim().slice(0, 155) || `Find out which movies ${profileName} loves, likes, or wishes to watch in the future.`;

    return {
        title: {
            default: `${profileName}`,
            template: `%s | ${profileName} | Starduzt`,
        },
        description: description,
        openGraph: {
            type: 'profile',
            siteName: 'Starduzt',
            title: profileName,
            description,
            images: userProfile.image
                ? [{ url: userProfile.image, alt: `${profileName}'s avatar` }]
                : undefined,
        },
    }
}

export default async function UserLayout({ params, children }: Props & { children: ReactNode }) {
    const usernamePromise = params;
    
    return (
        <div className="w-full pt-35 pb-20 px-8 md:px-12 lg:px-20 gap-10 xl:gap-16 2xl:gap-26 xl:gap-10 flex xl:flex-row flex-col items-center xl:items-start xl:justify-center">
            {/* Left side items */}
            <Suspense fallback={<SidebarSkeleton />}>
                <Sidebar usernamePromise={usernamePromise} />
            </Suspense>

            {/* Right side items */}
            {children}
        </div>
    )
}