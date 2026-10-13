import 'server-only'

import { Suspense } from 'react';
import type { ReactNode } from 'react';

import Sidebar from './Sidebar';
import SidebarSkeleton from './SidebarSkeleton';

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
    
    return (
        <div className="w-full pt-[130px] pb-[75px] px-[50px] md:px-[75px] 2xl:space-x-20 xl:space-x-12 flex xl:flex-row flex-col items-center xl:items-start xl:justify-center">
            {/* Left side items */}
            <Suspense fallback={<SidebarSkeleton />}>
                <Sidebar username={name} />
            </Suspense>

            {/* Right side items */}
            <>
                {children}
            </>
        </div>
    )
}