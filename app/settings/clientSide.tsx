'use client'

import { trpc } from '@/trpc/client';

import { useState } from 'react';
import Image from 'next/image';

type UserProps = {
    id: string;
    name: string;
    image?: string | null;
}

type ProfileFormProps = {
    id: string;
    userId: string;
    bio?: string;
    mood?: string;
    obsession?: number;
}

export default function UserPage({ user, profile }: {user: UserProps, profile: ProfileFormProps | null}) { 

    const TRPC_UPDATE_SETTINGS = trpc.user.updateSettings.useMutation();

    // use states
    const [name, setName] = useState(user.name);
    const [bio, setBio] = useState(profile?.bio ?? "");
    const [mood, setMood] = useState(profile?.mood ?? "");
    const [obsession, setObsession] = useState(profile?.obsession ?? -1);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        TRPC_UPDATE_SETTINGS.mutate({
            username: name,
            bio: bio,
            mood: mood,
            obsession: obsession,
        });
    };

    return (
        <>
            {/* Profile settings */}
            <div className="mt-4 mb-12 pb-2 font-semibold border-solid border-b-2 border-gray-600">
                <h2 className="">Profile</h2>

            </div>

            <form onSubmit={handleSubmit} className='space-y-8'>
                <div className="flex flex-row space-x-8 items-start">
                    {user.image ?
                        <Image
                            src={user.image}
                            width={250}
                            height={250}
                            alt="user profile icon"
                            className='rounded-full'
                        />
                        :
                        <div className="w-[250px] h-[250px] bg-gray-400">

                        </div>
                    }

                    <div className="pt-8">
                        <p className="text-sm mb-1 font-semibold">Username</p>
                        <input 
                            value={name} 
                            onChange={(e) => setName(e.target.value)} 
                            className='p-2 bg-transparent border-solid border-gray-600 border-2 rounded-md' 
                        />
                        {/* <input name="" id="name" placeholder={user.name} className='p-2 bg-transparent border-solid border-gray-600 border-2 rounded-md'></input> */}
                        
                        {/* bio and mood*/}
                        <div className="flex flex-row mt-4 space-x-8">
                            <div className="w-[450px]">
                                <p className="text-sm mb-1 font-semibold">Bio</p>
                                <textarea 
                                    rows={6}
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    placeholder="Who's staying for the end credits in the cinema?"
                                    className='w-full resize-none rounded-md border-2 border-gray-600 bg-transparent p-2 text-sm leading-tight whitespace-pre-wrap'
                                />
                                {/* <textarea 
                                    rows={6}
                                    placeholder="Who's staying for the end credits in the cinema?"
                                    className='w-full resize-none rounded-md border-2 border-gray-600 bg-transparent p-2 text-sm leading-tight whitespace-pre-wrap'>{bio}</textarea> */}
                            </div>

                            <div className="w-[310px]">
                                <p className="text-sm mb-1 font-semibold">Mood</p>
                                {/* <textarea
                                    rows={6}
                                    placeholder="What's on your mind?"
                                    className="w-full resize-none rounded-md border-2 border-gray-600 bg-transparent p-2 font-mono text-sm leading-tight whitespace-pre-wrap"
                                /> */}
                                <textarea
                                    rows={6}
                                    value={mood}
                                    onChange={(e) => setMood(e.target.value)}
                                    placeholder="What's on your mind?"
                                    className="w-full resize-none rounded-md border-2 border-gray-600 bg-transparent p-2 font-mono text-sm leading-tight whitespace-pre-wrap"
                                />
                            </div>
                        </div>

                        <div className="">
                            <input 
                                value={obsession} 
                                type='number'
                                onChange={(e) =>{
                                    const val = e.target.valueAsNumber;
                                    setObsession(isNaN(val) ? -1 : val);
                                }}
                                className='p-2 bg-transparent border-solid border-gray-600 border-2 rounded-md' 
                            />
                        </div>
                    </div>
                </div>
                
                <button 
                    type="submit" 
                    disabled={TRPC_UPDATE_SETTINGS.isPending}
                    className="p-2 bg-secondary rounded-md font-bold disabled:opacity-50"
                >
                    {TRPC_UPDATE_SETTINGS.isPending ? "Saving..." : "Save Changes"}
                </button>
            </form>
        </>
    )
}