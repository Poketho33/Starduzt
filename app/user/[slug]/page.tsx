import 'server-only'

import { auth } from '@/lib/auth';
import { headers } from "next/headers";

import { slugifyUsername } from '@/lib/user/slugifyUsername';
import { redirect } from 'next/navigation'

import Image from 'next/image';

import Favorite from './Favorite';

type paramsType = Promise<{ slug: string }>;

export default async function UserPage({
    params,
}: {
    params: paramsType;
}) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session?.user?.name) redirect("/login");
    
    const { slug } = await params;

    const slugFromName = slugifyUsername(session.user.name);
    if (slug !== slugFromName) redirect("/user/" + slugFromName);

    
    return (
        <div className="pt-[150px] px-[175px] flex flex-row space-x-20">
            {/* Fixed on the left */}
            <div className="space-y-4">
                {session.user?.image &&
                    <Image
                        src={session.user?.image}
                        width={200}
                        height={200}
                        alt="user profile icon"
                        className='rounded-full'
                    />
                }
                <p className="font-bold text-xl">{session?.user.name}</p>
                <div className="">hi, I'm the creator of this website. </div>
                <button className="bg-secondary">Edit profile</button>

                {/* Amount of follower / following */}
                {/* Achievements maybe? */}
            </div>

            <Favorite slug={slug}/>
            <div className="">

            </div>
        </div>
    )
}