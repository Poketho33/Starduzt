import 'server-only'

import { getQueryClient, HydrateClient, trpc } from '@/trpc/server';
import { noop } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { connection } from 'next/server';

import ClientSide from './clientSide';

export const metadata: Metadata = {
    title: "Settings",
    robots: { index: false },
}

export default async function UserPage({}: {}) {
    // dont check session as proxy does it already and getSettigns checks again
    
    // add await connection or trpc context complains of cookies, maybe there is a better way of doing this?
    await connection();

    const queryClient = getQueryClient();
    
    // maybe add an error check on the prefetch for unauthorized or other
    void queryClient
        .query(trpc.settings.getSettings.queryOptions())
        .catch(noop);
    
    return (
        <div className="py-25 md:py-35 xl:py-40 px-8 md:px-12">
            <div className="w-full flex flex-col items-center gap-6">
                <h1 className="text-lg md:text-2xl font-bold font-notable">Settings</h1>

                <HydrateClient>
                    <ClientSide />
                </HydrateClient>
            </div>
        </div>
    )
}