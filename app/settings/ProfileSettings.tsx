'use client'

import { trpc } from '@/trpc/client';
import { useState } from 'react';
import useDebounce from '@/components/debounce';
import Image from 'next/image';
import { usernameSchema } from '@/lib/validation/username';

import ChangeAvatar from "./ChangeAvatar";

type ProfileFormProps = {
    username: string;
    image?: string | null;
    bio?: string | null;
    mood?: string | null;
    
    obsession: {
        tmdbId: number;
        title: string;
        imgURL?: string | null;
    } | null;

    personalSelection: Array<{
        order: number;
        movie: {
            tmdbId: number;
            title: string;
            imgURL?: string | null;
        };
    }> | null;
}

function getErrorMessage(error: { message: string } | null | undefined) {
    if (!error) return "";
    try {
        const issues = JSON.parse(error.message);
        if (Array.isArray(issues) && issues[0]?.message) return issues[0].message as string;
    } catch {}
    return error.message;
}

export default function SettingsPage({ profile }: {profile: ProfileFormProps}) { 

    const TRPC_UPDATE_SETTINGS = trpc.user.updateSettings.useMutation({
        onSuccess: (data) => {
            // console.log("Updated successfully!", data);
        },
        onError: (error) => {
            console.log("Mutation failed:", error.message);
        },
    });
    
    // username
    const [name, setName] = useState(profile.username);
    const [debouncedName, setDebouncedNameNow] = useDebounce(name, 400);

    const parsed = usernameSchema.safeParse(name);
    const localError = !parsed.success ? parsed.error.issues[0].message : "";

    const debouncedParsed = usernameSchema.safeParse(debouncedName);
    const isOwnName =
        debouncedParsed.success &&
        debouncedParsed.data.toLowerCase() === profile.username.toLowerCase();

    const TRPC_IS_NAME_TAKEN = trpc.user.getNameTaken.useQuery(
        { username: debouncedName },
        { enabled: debouncedParsed.success && !isOwnName, retry: false }
    );

    const nameError =
        localError ||
        getErrorMessage(TRPC_IS_NAME_TAKEN.error) ||
        (TRPC_IS_NAME_TAKEN.data?.nameIsTaken ? "Name is already taken" : "");

    // true while the debounce or the request is still in flight
    const nameChecking = name !== debouncedName || TRPC_IS_NAME_TAKEN.isFetching;
    const canSubmit = parsed.success && !nameError && !nameChecking && !TRPC_UPDATE_SETTINGS.isPending;
    
    // use states
    const [bio, setBio] = useState(profile.bio ?? "");
    const [mood, setMood] = useState(profile.mood ?? "");
    const [obsession, setObsession] = useState(profile.obsession?.tmdbId ?? -1);
    const [personalSelection, setPersonalSelection] = useState<[number, number][]>(() => 
        Array.from({ length: 5 }, (_, index) => {
            const existing = profile.personalSelection?.find((item) => item.order === index);
            return [existing ? existing.movie.tmdbId : -1, index];
        })
    );
    const [showImage, setShowImage] = useState<boolean>(false);

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        if (!parsed.success || !canSubmit) return;
        TRPC_UPDATE_SETTINGS.mutate({
            username: parsed.data,
            bio: bio,
            mood: mood,
            obsession: obsession,
            personalSelection: personalSelection
        });
    };

    return (
        <div className="">
            <form onSubmit={handleSubmit} className='space-y-8'>
                <div className="flex flex-row space-x-8 items-start">
                    <button type="button" 
                        className="relative min-w-60 min-h-60 size-60 rounded-full overflow-hidden group"
                        onClick={() => setShowImage(true)}
                    >
                        {profile.image ?
                            <Image
                                src={profile.image}
                                fill
                                sizes='240px'
                                alt="user profile icon"
                                className='object-fit-cover group-hover:opacity-40 transition-[opacity] duration-150'
                                unoptimized
                            />
                            :
                            <div className="w-full h-full bg-gray-400 group-hover:opacity-40 transition-[opacity] duration-150"></div>
                        }
                        <svg viewBox="0 0 24 24" className='group-hover:opacity-100 opacity-0 transition-[opacity] duration-150 absolute top-1/2 left-1/2 -translate-1/2 fill-foreground min-w-8 min-h-8 size-8' xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" clipRule="evenodd" d="M21.1213 2.70705C19.9497 1.53548 18.0503 1.53547 16.8787 2.70705L15.1989 4.38685L7.29289 12.2928C7.16473 12.421 7.07382 12.5816 7.02986 12.7574L6.02986 16.7574C5.94466 17.0982 6.04451 17.4587 6.29289 17.707C6.54127 17.9554 6.90176 18.0553 7.24254 17.9701L11.2425 16.9701C11.4184 16.9261 11.5789 16.8352 11.7071 16.707L19.5556 8.85857L21.2929 7.12126C22.4645 5.94969 22.4645 4.05019 21.2929 2.87862L21.1213 2.70705ZM18.2929 4.12126C18.6834 3.73074 19.3166 3.73074 19.7071 4.12126L19.8787 4.29283C20.2692 4.68336 20.2692 5.31653 19.8787 5.70705L18.8622 6.72357L17.3068 5.10738L18.2929 4.12126ZM15.8923 6.52185L17.4477 8.13804L10.4888 15.097L8.37437 15.6256L8.90296 13.5112L15.8923 6.52185ZM4 7.99994C4 7.44766 4.44772 6.99994 5 6.99994H10C10.5523 6.99994 11 6.55223 11 5.99994C11 5.44766 10.5523 4.99994 10 4.99994H5C3.34315 4.99994 2 6.34309 2 7.99994V18.9999C2 20.6568 3.34315 21.9999 5 21.9999H16C17.6569 21.9999 19 20.6568 19 18.9999V13.9999C19 13.4477 18.5523 12.9999 18 12.9999C17.4477 12.9999 17 13.4477 17 13.9999V18.9999C17 19.5522 16.5523 19.9999 16 19.9999H5C4.44772 19.9999 4 19.5522 4 18.9999V7.99994Z" />
                        </svg>
                    </button>

                    <div className="pt-8">
                        <p className="text-sm mb-1 font-semibold">Username</p>
                        <input 
                            value={name} 
                            onChange={(e) => {
                                const v = e.target.value;
                                setName(v);
                                if (v === "") setDebouncedNameNow("");
                            }}
                            className='p-2 bg-transparent border-solid border-gray-600 border-2 rounded-md' 
                        />
                        <p className='text-sm text-red-400 mt-1'>{nameError}</p>
                        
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
                            </div>

                            <div className="w-[310px]">
                                <p className="text-sm mb-1 font-semibold">Mood</p>
                                <textarea
                                    rows={6}
                                    value={mood}
                                    onChange={(e) => setMood(e.target.value)}
                                    placeholder="What's on your mind?"
                                    className="w-full resize-none rounded-md border-2 border-gray-600 bg-transparent p-2 font-mono text-sm leading-tight whitespace-pre-wrap"
                                />
                            </div>
                        </div>

                        <div className="mt-8">
                            <p className="text-sm mb-1 font-semibold">Current Obsession</p>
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


                        <div className="mt-8">
                            <p className="text-sm mb-1 font-semibold">Your personal selection</p>
                            <div className="flex flex-row space-x-4">
                                {personalSelection.map(([tmdbId, order], index) => (
                                <input
                                    key={order}
                                    type="number"
                                    value={tmdbId === -1 ? "" : tmdbId}
                                    onChange={(e) => {
                                    const val = e.target.valueAsNumber;
                                    const newId = isNaN(val) ? -1 : val;

                                    setPersonalSelection((prev) =>
                                        prev.map((item, i) => (i === index ? [newId, order] : item))
                                    );
                                    }}
                                    placeholder={`Slot ${index + 1} TMDb ID`}
                                    className="p-2 bg-transparent border-solid border-gray-600 border-2 rounded-md"
                                />
                                ))}
                            </div>
                        </div>
                        
                        <div className='flex flex-row items-end gap-4'>
                            <button 
                                type="submit" 
                                disabled={!canSubmit}
                                className="p-2 mt-12 bg-secondary rounded-md font-bold disabled:opacity-50"
                            >
                                {TRPC_UPDATE_SETTINGS.isPending ? "Saving..." : "Save Changes"}
                            </button>

                            <p className='text-sm text-red-400'>{getErrorMessage(TRPC_UPDATE_SETTINGS.error)}</p>
                            <p className='text-sm'>{TRPC_UPDATE_SETTINGS.isSuccess ? "Settings were updated" : ""}</p>
                        </div>

                    </div>
                </div>
            </form>

            {showImage &&
                <ChangeAvatar goBack={() => setShowImage(false)} />
            }
        </div>
    )
}