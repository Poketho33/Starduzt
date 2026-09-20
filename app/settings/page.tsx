import 'server-only'

import { auth } from '@/lib/auth';
import { prisma } from '@/prisma';
import { headers } from "next/headers";
import { redirect } from 'next/navigation';

import ClientSide from './clientSide';


export default async function UserPage({}: {}) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session?.user?.name) redirect("/login");

    const userProfile = await prisma.userProfile.findUnique({
        where: { userId: session.user.id },
        include:{
            obsession: true,
            personalSelection: {
                orderBy: { order: 'asc' },
                include: {
                    movie: true,
                },
            }
        }
    });
    
    return (
        <div className="pt-[150px] px-[200px]">
            <h1 className="text-2xl font-bold">Settings</h1>

            <ClientSide user={session.user} profile={userProfile} />
        </div>
    )
}