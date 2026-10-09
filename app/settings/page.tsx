import 'server-only'

import { trpc } from '@/trpc/server';

import ClientSide from './clientSide';


export default async function UserPage({}: {}) {
    // dont check session as proxy does it already and getSettigns checks again

    const { userProfile } = await trpc.user.getSettings();
    
    return (
        <div className="pt-[150px] px-[200px]">
            <h1 className="text-2xl font-bold">Settings</h1>

            <ClientSide profile={userProfile} />
        </div>
    )
}