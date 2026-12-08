'use client'

import { trpc } from '@/trpc/client';
import { useState, useRef } from 'react';
import useDebounce from '@/components/debounce';
import Image from 'next/image';
import { usernameSchema } from '@/lib/validation/username';

import SearchMovie from '@/components/SearchMovie';
import ChangeAvatar from "./ChangeAvatar";
import { CrossSVG, EditSVG } from '@/components/commonSVG';
import { Movie } from '@/lib/types/movie';
import { authClient } from '@/lib/auth/client';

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
    // const { refetch } = authClient.getSession({ query: { disableCookieCache: true } });

    const TRPC_UPDATE_SETTINGS = trpc.user.updateSettings.useMutation({
        onSuccess: async () => await authClient.getSession({ query: { disableCookieCache: true } }),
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
    const [obsession, setObsession] = useState<Movie | null>(profile.obsession);
    const [personalSelection, setPersonalSelection] = useState<[number, Movie | null][]>(() => 
        Array.from({ length: 5 }, (_, index) => {
            const existing = profile.personalSelection?.find((item) => item.order === index);
            return [index, existing ? existing.movie : null];
        })
    );

    
    // popovers
    const avatarPopoverRef = useRef<HTMLDivElement | null>(null);
    const [showAvatar, setShowAvatar] = useState(false);
    const searchPopoverRef = useRef<HTMLDivElement | null>(null);
    const [movieSearchIndex, setMovieSearchIndex] = useState(-1);

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        if (!parsed.success || !canSubmit) return;
        TRPC_UPDATE_SETTINGS.mutate({
            username: parsed.data,
            bio: bio,
            mood: mood,
            obsession: obsession ? obsession.tmdbId : -1,
            personalSelection: Array.from({ length: 5 }, (_, index) => {
                return [index, personalSelection[index][1] ? personalSelection[index][1].tmdbId : -1];
            })
        });
    };

    function updateMovieId(next: Movie){
        const index = movieSearchIndex;
        if(index === -1) return;
        
        if(index === 5) setObsession(next);
        if(index >= 0 && index <= 4) setPersonalSelection((prev) =>
            prev.map((item, i) => (i === index ? [index, next] : item))
        );

        console.log(personalSelection);

        setMovieSearchIndex(-1);
    }

    return (
        <div className="">
            <form onSubmit={handleSubmit} className='space-y-8'>
                <div className="flex flex-row space-x-8 items-start">
                    <button type="button" popoverTarget="avatarPopover"
                        className="relative min-w-60 min-h-60 size-60 rounded-full overflow-hidden group"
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
                            <div className={`w-40 aspect-2/3 relative rounded-md overflow-hidden ${movieSearchIndex === 5 && "border-2 border-white"}`}>
                                <button type="button" onClick={() => {setMovieSearchIndex(5); searchPopoverRef.current?.showPopover();}} className="size-full group">
                                    {obsession ? 
                                        <Image
                                            src={`https://image.tmdb.org/t/p/w300${obsession.imgURL}`}
                                            alt={`${obsession.title} poster`}
                                            fill
                                            sizes="160px"
                                            className='group-hover:opacity-40 transition-opacity duration-150'
                                            unoptimized
                                        /> 
                                    :
                                        <div className="size-full bg-gray-800 text-gray-400 group-hover:opacity-40 transition-opacity duration-150 flex items-center justify-center">
                                            Select obsession
                                        </div>
                                    }
                                    <EditSVG />
                                </button>

                                {obsession &&
                                    <button type="button" aria-label="Remove obsession" 
                                        className="size-7 stroke-foreground stroke-2 fill-none bg-secondary p-1 rounded-lg absolute z-20 top-1 right-1 shadow-md" 
                                        onClick={() => setObsession(null)}
                                    >
                                        <CrossSVG />
                                    </button>
                                }
                            </div>
                        </div>


                        <div className="mt-8">
                            <p className="text-sm mb-1 font-semibold">Your personal selection</p>
                            <div className="flex flex-row space-x-4">
                                {personalSelection.map(([order, movie]) => (
                                    <div key={order} className={`w-40 aspect-2/3 relative rounded-md overflow-hidden ${movieSearchIndex === order && "border-2 border-white"}`}>
                                        <button type="button" onClick={() => {setMovieSearchIndex(order); searchPopoverRef.current?.showPopover();}} 
                                            className="size-full group"
                                        >
                                            {movie ? 
                                                <Image
                                                    src={`https://image.tmdb.org/t/p/w300${movie.imgURL}`}
                                                    alt={`${movie.title} poster`}
                                                    fill
                                                    sizes="160px"
                                                    className='group-hover:opacity-40 transition-opacity duration-150'
                                                    unoptimized
                                                /> 
                                            :
                                                <div className="size-full bg-gray-800 text-gray-400 group-hover:opacity-40 transition-opacity duration-150 flex items-center justify-center">
                                                    Select movie
                                                </div>
                                            }
                                            <EditSVG />
                                        </button>

                                        {movie &&
                                            <button type="button" aria-label={`Remove personal selection: ${order}`} 
                                                className="size-7 stroke-foreground stroke-2 fill-none bg-secondary p-1 rounded-lg absolute z-20 top-1 right-1 shadow-md" 
                                                onClick={() => setPersonalSelection((prev) =>
                                                    prev.map((item, i) => (i === order ? [order, null] : item))
                                                )}
                                            >
                                                <CrossSVG />
                                            </button>
                                        }
                                    </div>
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


            {/* Popover is used instead of useState + useEffect, 
                this means that useRef is used for logic + useState for not mounting on first paint and unmounts (and resets) when no movie selected*/}
            <div 
                className='m-auto h-[min(60vh,1000px)] w-[min(85vw,1000px)] rounded-xl bg-background'
                // className="h-200 w-200 bg-transparent fixed m-auto
                //     [position-anchor:--tpop03-a]
                //     [position-area:block-end_inline-end]
                //     [position-try-fallbacks:flip-block,flip-inline]
                //     supports-[anchor-name:--a]:inset-auto
                //     supports-[anchor-name:--a]:m-0
                //     supports-[anchor-name:--a]:mt-2.5" 
                // [anchor-name:--tpop03-a] on button that opens popover
                popover="auto" id="avatarPopover" ref={avatarPopoverRef}
                onToggle={(e) => {setShowAvatar(e.newState === "open")}}
            >
                {showAvatar &&
                    <ChangeAvatar goBack={() => avatarPopoverRef.current?.hidePopover()} />
                }
            </div>

            <div className="m-auto h-[min(60vh,800px)] w-[min(85vw,800px)] rounded-xl bg-background" 
                popover="auto" id="searchPopover" ref={searchPopoverRef}
                onToggle={(e) => {if(e.newState === "closed") setMovieSearchIndex(-1)}}
            >
                {movieSearchIndex >= 0 &&
                    <SearchMovie updateMovieId={updateMovieId} goBack={() => searchPopoverRef.current?.hidePopover()} />
                }
            </div>
        </div>
    )
}