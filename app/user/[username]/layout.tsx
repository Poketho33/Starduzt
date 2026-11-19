import 'server-only'

import { Suspense } from 'react';
import type { ReactNode } from 'react';

import Sidebar from './Sidebar';
import SidebarSkeleton from './SidebarSkeleton';

type paramsType = Promise<{ username: string }>;

export default async function UserLayout({ params, children }: {
    params: paramsType;
    children: ReactNode;
}) {
    const usernamePromise = params;
    
    return (
        <div className="w-full pt-[130px] pb-[75px] px-12 md:px-20 gap-12 2xl:gap-26 xl:gap-12 flex xl:flex-row flex-col items-center xl:items-start xl:justify-center">
            {/* Left side items */}
            <Suspense fallback={<SidebarSkeleton />}>
                <Sidebar usernamePromise={usernamePromise} />
            </Suspense>

            {/* Right side items */}
            <>
                {children}
            </>
        </div>
    )
}