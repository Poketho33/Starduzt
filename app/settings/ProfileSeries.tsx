'use client'

import { useMutation } from "@tanstack/react-query";
import { useTRPC } from '@/trpc/client';
import { useState, useRef } from 'react';
import Image from 'next/image';
import { getErrorMessage } from '@/lib/validation/error';

import SearchSeries from '@/components/SearchSeries';
import { CrossSVG, EditSVG } from '@/components/commonSVG';
import { Movie } from '@/lib/types/movie';

type ProfileFormProps = {    
    // obsession: {
    //     tmdbId: number;
    //     title: string;
    //     imgURL?: string | null;
    // } | null;

    personalSelectionSeries: {
        order: number;
        series: {
            title: string;
            tmdbId: number;
            imgURL: string | null;
        } | null;
    }[];
}


export default function ProfileSeries({ profile }: {profile: ProfileFormProps}) { 
    const trpc = useTRPC();

    const TRPC_UPDATE_SETTINGS = useMutation(trpc.settings.updateSettingsSeries.mutationOptions());

    const canSubmit = !TRPC_UPDATE_SETTINGS.isPending;
    
    // use states
    // const [obsession, setObsession] = useState<Movie | null>(profile.obsession);
    const [personalSelection, setPersonalSelection] = useState<[number, Movie | null][]>(() => 
        Array.from({ length: 5 }, (_, index) => {
            const existing = profile.personalSelectionSeries?.find((item) => item.order === index);
            return [index, existing ? existing.series : null];
        })
    );

    
    // popovers
    const searchPopoverRef = useRef<HTMLDivElement | null>(null);
    const [movieSearchIndex, setMovieSearchIndex] = useState(-1);

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        if (!canSubmit) return;
        TRPC_UPDATE_SETTINGS.mutate({
            // obsession: obsession ? obsession.tmdbId : -1,
            personalSelection: Array.from({ length: 5 }, (_, index) => {
                return [index, personalSelection[index][1] ? personalSelection[index][1].tmdbId : -1];
            })
        });
    };

    function updateMovieId(next: Movie){
        const index = movieSearchIndex;
        if(index === -1) return;
        
        // if(index === 5) setObsession(next);
        if(index >= 0 && index <= 4) setPersonalSelection((prev) =>
            prev.map((item, i) => (i === index ? [index, next] : item))
        );

        // console.log(personalSelection);

        setMovieSearchIndex(-1);
    }

    return (
        <div className="">
            <form onSubmit={handleSubmit} className=''>
                <div className="flex flex-col gap-8 items-start">
                    {/* <div className="">
                        <p className="text-sm mb-2 font-semibold">Current Obsession</p>
                        <div className={`min-w-20 w-20 sm:w-25 md:w-30 lg:w-35 xl:w-40 aspect-2/3 relative rounded-md overflow-hidden ${movieSearchIndex === 5 && "border-2 border-white"}`}>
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
                                    <div className="size-full text-xs md:text-sm bg-gray-800 text-gray-400 group-hover:opacity-40 transition-opacity duration-150 flex items-center justify-center">
                                        Select movie
                                    </div>
                                }
                                <EditSVG />
                            </button>

                            {obsession &&
                                <button type="button" aria-label="Remove obsession" 
                                    className="size-6 md:size-7 stroke-foreground stroke-2 fill-none bg-secondary p-1 rounded-lg absolute z-20 top-1 right-1 shadow-md" 
                                    onClick={() => setObsession(null)}
                                >
                                    <CrossSVG />
                                </button>
                            }
                        </div>
                    </div> */}


                    <div className="">
                        <p className="text-sm mb-2 font-semibold">Your personal selection</p>
                        {/* <div className="flex flex-row gap-2 md:gap-4 max-w-9/10 overflow-auto"> */}
                        <div className="max-w-[85vw] flex items-start gap-2 md:gap-4 md:gap-x-6 overflow-x-auto">
                            {personalSelection.map(([order, movie]) => (
                                <div key={order} className={`min-w-20 w-20 sm:w-25 md:w-30 lg:w-35 xl:w-40 aspect-2/3 relative rounded-md overflow-hidden ${movieSearchIndex === order && "border-2 border-white"}`}>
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
                                            <div className="size-full text-xs md:text-sm bg-gray-800 text-gray-400 group-hover:opacity-40 transition-opacity duration-150 flex items-center justify-center">
                                                Select series
                                            </div>
                                        }
                                        <EditSVG />
                                    </button>

                                    {movie &&
                                        <button type="button" aria-label={`Remove personal selection: ${order}`} 
                                            className="size-6 md:size-7 stroke-foreground stroke-2 fill-none bg-secondary p-1 rounded-lg absolute z-20 top-1 right-1 shadow-md" 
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
                </div>
            </form>

            <div className="m-auto h-[min(50vh,800px)] w-[min(85vw,800px)] rounded-xl bg-background" 
                popover="auto" id="searchPopover" ref={searchPopoverRef}
                onToggle={(e) => {if(e.newState === "closed") setMovieSearchIndex(-1)}}
            >
                {movieSearchIndex >= 0 &&
                    <SearchSeries updateMovieId={updateMovieId} goBack={() => searchPopoverRef.current?.hidePopover()} />
                }
            </div>
        </div>
    )
}