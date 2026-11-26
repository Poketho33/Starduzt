import 'server-only'

import { HydrateClient, trpc } from '@/trpc/server';
import type { Metadata } from 'next';

import ClientSide from './clientSide';
import { connection } from 'next/server';

export const metadata: Metadata = {
    title: "Settings",
    robots: { index: false },
}

export default async function UserPage({}: {}) {
    // dont check session as proxy does it already and getSettigns checks again
    
    // add await connection or trpc context complains of cookies, maybe there is a better way of doing this?
    await connection();
    
    await trpc.user.getSettings.prefetch();
    
    return (
        <div className="py-40 px-20">
            <div className="px-40">
                <h1 className="w-full text-2xl text-start font-bold pb-6 font-notable">Settings</h1>

                <HydrateClient>
                    <ClientSide />
                </HydrateClient>
            </div>
        </div>
    )
}