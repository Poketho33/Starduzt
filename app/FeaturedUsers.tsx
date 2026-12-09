"use client"

import Image from "next/image";
import Link from "next/link";
import { use } from "react";


type FeaturedProps = {
    featuredUsersPromise: Promise<{
        username: string;
        image: string | null;
    }[]>;
}

export default function FeaturedUsers({ featuredUsersPromise } : FeaturedProps){
    const featuredUsers = use(featuredUsersPromise);

    return (
        <div className="flex flex-wrap gap-4 max-w-[min(100%,1200px)] overflow-x-auto">
            {featuredUsers.map((u) => (
                <Link href={`/users/${encodeURIComponent(u.username)}`} key={u.username} className="flex flex-col items-center gap-2">
                    <div className="relative min-w-15 min-h-15 size-15 md:min-w-25 md:min-h-25 md:size-25 rounded-full overflow-hidden">
                        {u.image ? 
                            <Image 
                                src={u.image}
                                alt={`${u.username} avatar`}
                                fill
                                unoptimized
                            />
                        :
                            <div className="size-full text-sm flex items-center justify-center text-gray-400 bg-gray-900">
                                No avatar
                            </div>
                        }
                    </div>
                    <p className="font-bold text-base md:text-lg">
                        {u.username}
                    </p>
                </Link>
            ))}
        </div>
    )
}