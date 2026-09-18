import 'server-only'

import { auth } from '@/lib/auth';
import { headers } from "next/headers";

import { slugifyUsername } from '@/lib/user/slugifyUsername';
import { redirect } from 'next/navigation'

import Image from 'next/image';

import PersonalSelection from './PersonalSelection';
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
        <div className="pt-[150px] px-[125px] flex flex-row justify-between">
            {/* Fixed on the left */}
            <div className="max-w-[250px]">
                {session.user?.image &&
                    <Image
                        src={session.user?.image}
                        width={250}
                        height={250}
                        alt="user profile icon"
                        className='rounded-full'
                    />
                }
                <p className="font-bold text-xl mt-6">{session?.user.name}</p>
                <div className="text-sm">hi, I'm the creator of this website. I love watching movies every day...</div>
                <button className="bg-gray-700 mt-4 w-full py-2 rounded-xl text-sm">Edit profile</button>

                <div className="flex flex-row space-x-2 mt-4 text-gray-300">
                    <p className="text-sm">1 follower</p>
                    <div className="">⋅</div>
                    <p className="text-sm">1 following</p>
                </div>

                {/* Amount of follower / following */}
                {/* Achievements maybe? */}
            </div>

            <div className="flex flex-col space-y-12">
                <PersonalSelection slug={slug}/>
                <Favorite slug={slug} />

            </div>

            <div className="">

            </div>
        </div>
    )
}