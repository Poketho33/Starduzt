import 'server-only'

import { trpc } from '@/trpc/server';
import type { Metadata } from 'next';

import ClientSide from './clientSide';

export const metadata: Metadata = {
    title: "Settings",
    robots: { index: false },
}

export default async function UserPage({}: {}) {
    // dont check session as proxy does it already and getSettigns checks again

    const { userProfile } = await trpc.user.getSettings();
    
    return (
        <div className="py-40 px-20">
            <div className="px-40">
                <h1 className="w-full text-2xl text-start font-bold pb-6 font-notable">Settings</h1>

                <ClientSide profile={userProfile} />
            </div>
        </div>
    )
}