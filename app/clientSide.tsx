'use client'

import { trpc } from '@/trpc/client';
import { useRef, useState } from "react";
import Image from "next/image";
import useDebounce from '@/components/debounce';
import { usernameSchema } from '@/lib/validation/username';
import Link from 'next/link';


export default function ClientSide(){
    const [profileName, setProfileName] = useState("");
    const [debouncedName, setDebouncedNameNow] = useDebounce(profileName.trim(), 500);

    const containerRef = useRef<HTMLDivElement | null>(null);
    const [showResults, setShowResults] = useState(false);

    const parsed = usernameSchema.safeParse(profileName);
    const localError = !parsed.success ? parsed.error.issues[0].message : "";

    const debouncedParsed = usernameSchema.safeParse(debouncedName);
    const isDebouncing = profileName.trim() !== debouncedName;

    const searchQuery = trpc.user.searchUserByName.useQuery(
        { username: debouncedName },
        { enabled: debouncedParsed.success, retry: false }
    );

    const results = searchQuery.data ?? [];

    return (
        <div className="flex flex-col items-center gap-2">
            <p className="font-notable text-xl md:text-2xl">Find what you're looking for</p>
            <div className="relative flex gap-2 w-full max-w-3xl" ref={containerRef}>
                <p className="p-2 bg-secondary rounded-xl font-bold">Users</p> 
                <input 
                    id="profile-search"
                    type="text" 
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Username"
                    className='w-full bg-foreground text-background rounded-md px-1' 
                    
                    onFocus={() => setShowResults(true)}
                    onBlur={(e) => {
                        if (!containerRef.current?.contains(e.relatedTarget as Node | null)) setShowResults(false);
                    }}
                    onKeyDown={(e) => { if (e.key === "Escape") setShowResults(false); }}
                />

                {showResults &&
                    <div onMouseDown={(e) => e.preventDefault()} className="absolute inset-x-0 min-h-10 top-full z-20 mt-3 max-h-72 overflow-y-auto rounded-md border border-gray-600 bg-background p-1 shadow-xl">
                        {localError && profileName !== "" &&
                            <p className="text-sm text-red-400">{localError}</p>
                        }
                        {searchQuery.isLoading &&
                            <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-600 border-t-transparent"></div>
                        }
                        {!isDebouncing && searchQuery.isSuccess && results.length === 0 &&
                            <p className="text-sm text-gray-400">Could not find user</p>
                        }
                        {!isDebouncing && results.length > 0 && (
                            <ul className="">
                                {results.map((profile) => (
                                    <li key={profile.username}>
                                        <Link 
                                            href={`/users/${encodeURIComponent(profile.username)}`}
                                            onClick={() => {setProfileName(""); setDebouncedNameNow("");}}
                                            className="flex items-center gap-4 rounded-md px-2 py-1.5 hover:bg-white/10"
                                        >
                                            <div className="relative size-10 rounded-full overflow-hidden">
                                                {profile.image ? 
                                                    <Image 
                                                        src={profile.image}
                                                        alt={`Avatar of ${profile.username}`} 
                                                        fill
                                                        className='object-cover'
                                                        unoptimized
                                                    />
                                                :
                                                    <div className="size-full"></div>
                                                }
                                            </div>
                                            <p className="font-semibold">{profile.username}</p>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                }
            </div>
        </div>
    )
} 