import 'server-only'

import { auth } from '@/lib/auth/server';
import { trpc } from '@/trpc/server';
import { redirect } from 'next/navigation';

import ClientSide from './clientSide';


export default async function UserPage({}: {}) {
    const { data } = await auth.getSession();
    if (!data?.user) redirect("/login");

    const profileData = await trpc.user.getUserProfile({ userId: data.user.id });
    if (!profileData || !profileData.userProfile) {

    }
    const { userProfile } = profileData;
    
    return (
        <div className="pt-[150px] px-[200px]">
            <h1 className="text-2xl font-bold">Settings</h1>

            <ClientSide profile={userProfile} />
        </div>
    )
}