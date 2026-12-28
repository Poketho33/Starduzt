'use client'

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from '@/trpc/client';
import { useState, useRef } from 'react';
import useDebounce from '@/components/debounce';
import Image from 'next/image';
import { usernameSchema } from '@/lib/validation/username';
import { getErrorMessage } from '@/lib/validation/error';
import { inputTextSchema } from '@/lib/validation/textInput';

import ChangeAvatar from "./ChangeAvatar";
import { EditSVG } from '@/components/commonSVG';

type ProfileFormProps = {
    username: string;
    image: string | null;
    bio: string | null;
    mood: string | null;
}

export default function SettingsPage({ profile }: {profile: ProfileFormProps}) {
    const trpc = useTRPC();
    const queryClient = useQueryClient();

    const TRPC_UPDATE_SETTINGS = useMutation(trpc.settings.updateSettingsProfile.mutationOptions({
        onSuccess: () => queryClient.invalidateQueries({ queryKey: trpc.user.getUser.queryKey() }),
    }));
    
    // username
    const [name, setName] = useState(profile.username);
    const [debouncedName, setDebouncedNameNow] = useDebounce(name, 400);

    const parsedName = usernameSchema.safeParse(name);
    const localErrorName = !parsedName.success ? parsedName.error.issues[0].message : "";

    const debouncedParsedName = usernameSchema.safeParse(debouncedName);
    const isOwnName =
        debouncedParsedName.success &&
        debouncedParsedName.data.toLowerCase() === profile.username.toLowerCase();

    const TRPC_IS_NAME_TAKEN = useQuery(trpc.settings.getNameTaken.queryOptions(
        { username: debouncedName },
        { enabled: debouncedParsedName.success && !isOwnName, retry: false }
    ));

    const nameError =
        localErrorName ||
        getErrorMessage(TRPC_IS_NAME_TAKEN.error) ||
        (name === debouncedName && TRPC_IS_NAME_TAKEN.data?.nameIsTaken ? "Name is already taken" : "");

    // true while the debounce or the request is still in flight
    const nameChecking = name !== debouncedName || TRPC_IS_NAME_TAKEN.isFetching;
    

    // bio
    const [bio, setBio] = useState(profile.bio ?? "");
    // const [debouncedBio, setDebouncedBioNow] = useDebounce(bio, 400);
    
    const parsedBio = inputTextSchema.safeParse(bio);
    const localErrorBio = !parsedBio.success ? parsedBio.error.issues[0].message : "";
    
    // const debouncedParsedBio = inputTextSchema.safeParse(debouncedBio);
    
    // mood
    const [mood, setMood] = useState(profile.mood ?? "");
    // const [debouncedMood, setDebouncedMoodNow] = useDebounce(mood, 400);
    
    const parsedMood = inputTextSchema.safeParse(mood);
    const localErrorMood = !parsedMood.success ? parsedMood.error.issues[0].message : "";
    
    // const debouncedParsedMood = inputTextSchema.safeParse(debouncedMood);
    
    // popovers
    const avatarPopoverRef = useRef<HTMLDivElement | null>(null);
    const [showAvatar, setShowAvatar] = useState(false);
    
    
    const canSubmit = parsedName.success && !nameError && !nameChecking && parsedBio.success && parsedMood.success && !TRPC_UPDATE_SETTINGS.isPending;

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        if (!canSubmit) return;
        TRPC_UPDATE_SETTINGS.mutate({
            username: parsedName.data,
            bio: parsedBio.data,
            mood: parsedMood.data,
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
                    <p className='text-sm text-red-400 mt-1'>{localErrorBio}</p>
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
                    <p className='text-sm text-red-400 mt-1'>{localErrorMood}</p>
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