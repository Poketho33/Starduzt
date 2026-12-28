'use client'

import Image from 'next/image';
import { useLayoutEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';

import MovieCard from '../MediaCard';
import { ArrowSVG } from '../commonSVG';
import { Loader } from '../Loader';
import { DIRECTOR_JOBS, PersonRole, PRODUCER_JOBS, WRITER_JOBS } from '@/lib/types/credits';


type LogoProps = {
    movieTitle: string;
    tmdbId: number;
};

export function Logo({ movieTitle, tmdbId }: LogoProps) {
    const trpc = useTRPC();
    const logo = useQuery(trpc.tmdb.getLogo.queryOptions({ query: tmdbId }));

    if(!logo.data) return null;

    return (
        <div
            className="relative mr-10 mb-6 max-w-full hidden lg:block"  
            style={{
                width: `min(${21.875}rem, ${21.875 * logo.data.aspect_ratio}rem)`,
                aspectRatio: logo.data.aspect_ratio,
            }}
        >
            <Image
                src={`https://image.tmdb.org/t/p/w500${logo.data.file_path}`}
                alt={`${movieTitle} logo`}
                fill
                sizes="350px"
                className="object-contain"
                unoptimized
            />
        </div>
    )
}



type Props = {
    tmdbId: number;
}

export function CoreCrew({ tmdbId } : Props ) {
    const trpc = useTRPC();
    const query = useQuery(trpc.tmdb.getCredits.queryOptions({ query: tmdbId }));

    const crew = query.data?.crew ?? [];

    const directors = crew
        .filter(p =>
            DIRECTOR_JOBS.has(p.job)
        );

    const people: PersonRole[] = directors.map((c) => ({
        id: c.id,
        name: c.name,
        roles: [c.job],
    }));


    for (const member of crew) {
        const matchedJob = WRITER_JOBS.has(member.job) || PRODUCER_JOBS.has(member.job);
        if (matchedJob) {
            const person = people.find((p) => p.id === member.id);
            if(person){
                person.roles.push(member.job);
            }else{
                people.push({ name: member.name, roles: [member.job], id: member.id });
            }
        }
    }

    const keyPeople = people.slice(0, 5).map(p => ({
        name: p.name,
        role: p.roles.join(", "),
    }));

    return (
        <div className="gap-2 md:gap-4 flex flex-wrap">
            {keyPeople.map((person, index) => (
                <div key={index} className="inline-block px-4 lg:text-base md:text-sm text-xs">
                    <p className="inline-block pr-2">{person.name}</p>
                    <div className="h-[2px] bg-secondary w-full"></div>
                    <p className="opacity-60 pr-2">{person.role}</p>
                </div>
            ))}
        </div>
    )
}



export function Videos({ tmdbId }: Props) {
    const trpc = useTRPC();
    const query = useQuery(trpc.tmdb.getVideos.queryOptions({ query: tmdbId }));

    const videos = query.data ?? [];

    const trailer =
        videos.find(
            (vid) =>
                vid.type === "Trailer" &&
                vid.official === true
        ) ??
        videos.find(
            (vid) =>
                vid.type === "Trailer"
        );

    const [hasClicked, setHasClicked] = useState(false);
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const selected =
        videos.find((v) => v.key === selectedKey) ?? trailer ?? null;

    useLayoutEffect(() => {
        return () => setHasClicked(false);
    }, []);

    if(query.isPending){
        return (
            <div className="h-50 w-full flex items-center justify-center">
                <Loader />
            </div>
        )
    }

    if(query.isError){
        return (
            <div className="h-50 w-full flex items-center justify-center">
                Failed to load videos.
            </div>
        )
    }

    if(videos.length === 0) return (
        <div className='h-50 w-full flex items-center justify-center'>
            <p className="text-center">No videos could be found</p>
        </div>
    )

    return (
        <div className="p-6 md:p-8">
            <div className="grid grid-rows-[1fr_14rem] sm:grid-rows-[1fr] sm:grid-cols-[1fr_8rem] md:grid-cols-[1fr_10rem] lg:grid-cols-[1fr_14rem] xl:grid-cols-[1fr_18rem] 2xl:grid-cols-[1fr_20rem] gap-y-6 gap-x-8 lg:gap-x-12">
                {selected ?
                    <div className="aspect-video w-full min-w-0">
                        {hasClicked &&
                            <iframe
                                key={selected.key}
                                className="size-full rounded-xl"
                                src={`https://www.youtube-nocookie.com/embed/${selected.key}?autoplay=1&playsinline=1`}
                                title={selected.name}
                                allowFullScreen
                            />
                        }
                        {!hasClicked &&
                            <button className="relative size-full rounded-xl overflow-hidden" onClick={() => setHasClicked(true)}>
                                <Image
                                    fill
                                    sizes="(max-width: 639px) 100vw, (max-width: 767px) calc(100vw - 8rem - 2rem), (max-width: 1023px) calc(100vw - 10rem - 2rem), (max-width: 1279px) calc(100vw - 14rem - 3rem), (max-width: 1535px) calc(100vw - 18rem - 2rem), calc(100vw - 20rem - 2rem)"
                                    title={selected.name}
                                    src={`https://img.youtube.com/vi/${selected.key}/maxresdefault.jpg`}
                                    alt={selected.name}
                                    unoptimized
                                />
                                <div className="absolute top-1/2 left-1/2 -translate-1/2 size-20 bg-black/20 rounded-full p-4 fill-foreground">
                                    <ArrowSVG />
                                </div>
                            </button>

                        }

                        <h2 className="mt-1 line-clamp-1 text-base md:text-xl font-bold">{selected.name}</h2>
                    </div>
                :
                    <div className='aspect-video w-full min-w-0 flex items-center justify-center flex-col text-gray-300'>
                        {!trailer && <p>No trailer found.</p>}
                        <p>Select a video</p>
                    </div>
                }

                <div className="relative">
                    <div className="absolute inset-0 flex flex-col gap-2 lg:gap-4 overflow-y-auto">
                        {videos.map((video) => (
                            <button key={video.key} className="flex flex-row sm:flex-col gap-x-4">
                                <div className="min-w-30 w-30 sm:w-full aspect-video relative" onClick={() => setSelectedKey(video.key)}>
                                    <Image
                                        fill
                                        sizes="(max-width: 639px) 120px, (max-width: 767px) 128px, (max-width: 1023px) 160px, (max-width: 1279px) 224px, (max-width: 1535px) 288px, 320px"
                                        title={video.name}
                                        src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                                        alt={video.name}
                                        className={
                                            video === selected
                                                ? "cursor-pointer rounded-xl border-4 border-white"
                                                : "cursor-pointer rounded-xl"
                                        }
                                        fetchPriority="low"
                                        unoptimized
                                    />
                                </div>
                                <p className="mt-1 line-clamp-2 text-sm font-semibold text-start">{video.name}</p>
                            </button>
                        ))}
                    </div>
                </div>

            </div>

        </div>
    );
}




export function CoreCast({ tmdbId } : Props ) {
    const trpc = useTRPC();
    const query = useQuery(trpc.tmdb.getCredits.queryOptions({ query: tmdbId }));

    const cast = query.data?.cast ?? [];

    if(query.isPending){
        return (
            <div className="h-25 w-full flex items-center justify-center">
                <Loader />
            </div>
        )
    }

    if(query.isError){
        return (
            <div className="h-25 w-full flex items-center justify-center">
                Failed to load videos.
            </div>
        )
    }

    if(cast.length === 0) {
        return (
            <div className="h-25 flex items-center justify-center">
                <p className="-mt-6">Seems like this movie doesn't feature a cast...</p>
            </div>
        )
    }

    return (
        <div className="flex flex-row flex-wrap items-start justify-center gap-4 md:gap-10 pb-10">
            {cast
                .slice(0, 5)
                .map(c => (
                    <div key={c.credit_id} className='flex items-center flex-col gap-2 max-w-20 lg:max-w-30'>
                        <div className="relative size-20 lg:size-30 overflow-hidden rounded-full">
                            {c.profile_path ? (
                                <Image
                                    src={`https://image.tmdb.org/t/p/w185${c.profile_path}`}
                                    alt={c.name}
                                    fill
                                    sizes="(max-width: 1023px) 100px, 120px"
                                    className='object-cover object-[0_20%]'
                                    unoptimized
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-600 text-black text-xs select-none">
                                    No Image
                                </div>
                            )}
                        </div>
                        <div className="">
                            <p className="text-sm md:text-base font-semibold">{c.name}</p>
                            <p className="text-xs md:text-sm text-gray-400">{c.character}</p>
                        </div>
                    </div>
                ))}
        </div>
    )
}


type CollectionProps = {
    collectionId: number;
}

export function Collection({ collectionId } : CollectionProps ){
    const trpc = useTRPC();
    const query = useQuery(trpc.tmdb.getCollection.queryOptions({ query: collectionId }));

    const collection = query.data;

    if (!collection?.parts || query.isError || collection.parts.length === 0) return null;
    
    return (
        <div className="px-4 sm:px-8 md:px-12 py-10 flex flex-col items-center gap-y-4 md:gap-y-8 w-full">
            <h2 className="font-notable text-lg md:text-2xl">{collection.name}</h2>
            <div className="w-full flex items-center justify-center-safe md:justify-start gap-x-4 md:gap-x-6 overflow-x-auto pb-3">
                {collection.parts.map((part) => (
                    <MovieCard
                        key={part.id}
                        mediaItemType="movie"
                        mediaItem={{
                            tmdbId: part.id,
                            title: part.title,
                            imgURL: part.poster_path,
                        }}
                    />
                ))}
            </div>
        </div>
    );
}