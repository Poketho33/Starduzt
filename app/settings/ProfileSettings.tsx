'use client'

import { trpc } from '@/trpc/client';
import { useState, useRef } from 'react';
import useDebounce from '@/components/debounce';
import Image from 'next/image';
import { usernameSchema } from '@/lib/validation/username';
import { getErrorMessage } from '@/lib/validation/error';

import ChangeAvatar from "./ChangeAvatar";
import { EditSVG } from '@/components/commonSVG';

type ProfileFormProps = {
    username: string;
    image: string | null;
    bio: string | null;
    mood: string | null;
}

export default function SettingsPage({ profile }: {profile: ProfileFormProps}) { 
    const utils = trpc.useUtils();

    const TRPC_UPDATE_SETTINGS = trpc.settings.updateSettingsProfile.useMutation({
        onSuccess: () => utils.user.getUser.invalidate(),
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

    const TRPC_IS_NAME_TAKEN = trpc.settings.getNameTaken.useQuery(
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
    
    // popovers
    const avatarPopoverRef = useRef<HTMLDivElement | null>(null);
    const [showAvatar, setShowAvatar] = useState(false);

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        if (!parsed.success || !canSubmit) return;
        TRPC_UPDATE_SETTINGS.mutate({
            username: parsed.data,
            bio: bio,
            mood: mood,
        });
    };

    return (
        <div className="">
            <form onSubmit={handleSubmit} className='flex flex-col gap-4 md:gap-8 items-start'>
                <div className="flex gap-4 md:gap-8 flex-row items-center">
                    <button type="button" popoverTarget="avatarPopover"
                        className="relative min-w-20 sm:min-w-30 md:min-w-40 lg:min-w-50 aspect-square rounded-full overflow-hidden group"
                    >
                        {profile.image ?
                            <Image
                                src={profile.image}
                                fill
                                sizes='240px'
                                alt="user profile icon"
                                className='object-fit-cover group-hover:opacity-40 transition-opacity duration-150'
                                unoptimized
                            />
                            :
                            <div className="w-full h-full bg-gray-400 group-hover:opacity-40 transition-opacity duration-150"></div>
                        }
                        <EditSVG />
                    </button>

                    <div className="max-w-2/5">
                        <p className="text-sm mb-1 font-semibold">Username</p>
                        <input 
                            value={name} 
                            onChange={(e) => {
                                const v = e.target.value;
                                setName(v);
                                if (v === "") setDebouncedNameNow("");
                            }}
                            className='p-2 text-sm sm:text-base bg-transparent border-solid border-gray-600 border-2 rounded-md' 
                        />
                        <p className='text-sm text-red-400 mt-1'>{nameError}</p>
                    </div>
                </div>
                    
                <div className="w-full">
                    <p className="text-sm mb-1 font-semibold">Bio</p>
                    <textarea 
                        rows={6}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Who's staying for the end credits in the cinema?"
                        className='w-full resize-none rounded-md border-2 border-gray-600 bg-transparent p-2 text-sm leading-tight whitespace-pre-wrap'
                    />
                </div>

                <div className="w-70">
                    <p className="text-sm mb-1 font-semibold">Mood</p>
                    <textarea
                        rows={6}
                        value={mood}
                        onChange={(e) => setMood(e.target.value)}
                        placeholder="What's on your mind?"
                        className="w-full resize-none rounded-md border-2 border-gray-600 bg-transparent p-2 font-mono text-sm leading-tight whitespace-pre-wrap"
                    />
                </div>

                
                <div className='flex flex-col gap-2 mt-4'>
                    <button 
                        type="submit" 
                        disabled={!canSubmit}
                        className="p-2 bg-secondary rounded-md text-sm md:text-base font-bold disabled:opacity-50"
                    >
                        {TRPC_UPDATE_SETTINGS.isPending ? "Saving..." : "Save Changes"}
                    </button>

                    <p className='text-sm text-red-400'>{getErrorMessage(TRPC_UPDATE_SETTINGS.error)}</p>
                    <p className='text-sm text-green-400'>{TRPC_UPDATE_SETTINGS.isSuccess ? "Settings were updated" : ""}</p>
                </div>

            </form>


            {/* Popover is used instead of useState + useEffect, 
                this means that useRef is used for logic + useState for not mounting on first paint and unmounts (and resets) when no movie selected*/}
            <div 
                className='m-auto h-[min(60vh,1000px)] w-[min(85vw,1000px)] rounded-xl bg-background'
                popover="auto" id="avatarPopover" ref={avatarPopoverRef}
                onToggle={(e) => {setShowAvatar(e.newState === "open")}}
            >
                {showAvatar &&
                    <ChangeAvatar goBack={() => avatarPopoverRef.current?.hidePopover()} />
                }
            </div>
        </div>
    )
}