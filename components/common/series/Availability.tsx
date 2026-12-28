'use client'

import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { useMemo, useState } from "react";
import Image from "next/image";

import { biggestFlatrateProviders, type ProviderItem } from "@/lib/types/availability";

import ISOcountries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import { polyfillCountryFlagEmojis } from "country-flag-emoji-polyfill";

import { Loader } from '@/components/Loader';

polyfillCountryFlagEmojis();
ISOcountries.registerLocale(en);

type Props = {
    tmdbId: number;
};

function isoToFlagEmoji(iso: string) {
    return iso
        .toUpperCase()
        .replace(/./g, char =>
            String.fromCodePoint(127397 + char.charCodeAt(0))
        );
}


const bigIds = new Set(biggestFlatrateProviders.map((p) => p.id));

function groupProviders(results: Record<string, any> = {}) {
    const countriesById: Record<number, string[]> = {};
    const extraProviders = new Map<number, ProviderItem>();

    for (const [countryCode, country] of Object.entries(results)) {
        for (const p of country.flatrate ?? []) {
            (countriesById[p.provider_id] ??= []).push(countryCode);

            if (!extraProviders.has(p.provider_id) && !bigIds.has(p.provider_id)) {
                extraProviders.set(p.provider_id, {
                    id: p.provider_id,
                    name: p.provider_name,
                    imageUrl: p.logo_path
                        ? `https://image.tmdb.org/t/p/w154${p.logo_path}`
                        : null,
                });
            }
        }
    }

    return { countriesById, extraProvidersUnsorted: [...extraProviders.values()] };
}


export default function Availability({ tmdbId }: Props) {
    const trpc = useTRPC();

    const [selected, setSelected] = useState<number[]>([8]);

    const query = useQuery(trpc.tmdb.getSeriesAvailability.queryOptions(
        { query: tmdbId },
        { enabled: !!tmdbId }
    ));

    
    const { countriesById, extraProviders } = useMemo(() => {
        const results = query.data?.results;
        const { countriesById, extraProvidersUnsorted } = groupProviders(results);

        const extraProviders = extraProvidersUnsorted
            .sort((a, b) => (countriesById[b.id]?.length ?? 0) - (countriesById[a.id]?.length ?? 0));
        
        return { countriesById, extraProviders };
    }, [query.data]);
    
    
    if(query.isPending){
        return (
            <div className="py-6 w-full flex items-center justify-center">
                <Loader />
            </div>
        )
    }

    if(query.isError){
        return (
            <div className="py-6 w-full flex items-center justify-center">
                Failed to load credits.
            </div>
        )
    }
    
    const toggle = (id: number) =>
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

    const selectedProviders = [...biggestFlatrateProviders, ...extraProviders].filter((p) =>
        selected.includes(p.id)
    );

    const availableSelected = selectedProviders.filter(
        (p) => (countriesById[p.id]?.length ?? 0) > 0
    );


    return (
        <div className="space-y-12 px-8 md:px-12 pb-8">
            {/* providers */}
            <div className="flex flex-col md:flex-row justify-between gap-6">

                <div className="flex flex-col space-y-2">            
                    <p className="text-sm text-gray-400">Popular streaming services</p>
                    
                    <div className="flex flex-wrap gap-1">
                        {biggestFlatrateProviders.map((provider) => {
                            const isSelected = selected.includes(provider.id);
                            const count = countriesById[provider.id]?.length ?? 0;

                            return (
                                <button
                                    key={provider.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() => toggle(provider.id)}
                                    className={`relative size-14 sm:size-16
                                        ${count === 0 ? "opacity-40" : ""}    
                                    `}
                                >
                                    {provider.imageUrl ? (
                                        <Image
                                            src={provider.imageUrl}
                                            alt={provider.name}
                                            fill
                                            className={`rounded-lg border-4 ${
                                                isSelected ? "border-foreground" : "border-transparent"
                                            }`}
                                            unoptimized
                                        />
                                    ) : (
                                        <div
                                            className={`size-20 rounded-md bg-neutral-700 border-4 ${
                                                isSelected ? "border-foreground" : "border-transparent"
                                            }`}
                                        />
                                    )}
                                </button>
                            );
                        })}                        
                    </div>

                    <p className="text-sm text-gray-400">All streaming services with this movie</p>

                    <div className="flex flex-wrap gap-1">                    
                        {extraProviders.map((provider) => {
                            const isSelected = selected.includes(provider.id);
                            const count = countriesById[provider.id]?.length ?? 0;

                            return (
                                <button
                                    key={provider.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() => toggle(provider.id)}
                                    className={`relative size-14 sm:size-16
                                        ${count === 0 ? "opacity-40" : ""}    
                                    `}
                                >
                                    {provider.imageUrl ? (
                                        <Image
                                            src={provider.imageUrl}
                                            alt={provider.name}
                                            fill
                                            className={`rounded-lg border-4 
                                                ${isSelected ? "border-foreground" : "border-transparent"}
                                            `}
                                            unoptimized
                                        />
                                    ) : (
                                        <div
                                            className={`size-20 rounded-md bg-neutral-700 border-4 ${
                                                isSelected ? "border-foreground" : "border-transparent"
                                            }`}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <button className="self-start bg-secondary p-2 md:p-3 min-w-fit h-auto rounded-full text-sm md:text-base font-semibold md:my-8" onClick={() => setSelected([])}>Deselect all</button>
            </div>

            {selected.length === 0 && (
                <p className="text-center text-gray-400 text-sm md:text-base">Select a streaming service.</p>
            )}

            {selected.length > 0 && availableSelected.length === 0 && (
                <p className="text-center text-gray-400 text-sm md:text-base">
                    Not available on any of the selected services.
                </p>
            )}

            {/* one card per selected provider */}
            <div className="flex flex-row gap-4 lg:mx-12 overflow-x-auto">
                {availableSelected.map((provider) => {
                    const countries = countriesById[provider.id];
                    return (
                        <div key={provider.id} className="p-4 border-2 border-gray-600 min-w-70 w-70 md:min-w-85 md:w-85 rounded-md">
                            <div className="flex items-center gap-x-4 pb-4">
                                {provider.imageUrl && (
                                    <Image
                                        src={provider.imageUrl}
                                        width={50}
                                        height={50}
                                        alt={`${provider.name} logo`}
                                        className="rounded-md"
                                        unoptimized
                                    />
                                )}
                                <h2 className="text-base sm:text-lg md:text-xl font-bold">
                                    {provider.name} ({countries.length})
                                </h2>
                            </div>
                            <div className="overflow-y-scroll max-h-80 md:max-h-125 pb-4 space-y-2">
                                {countries.map((code) => (
                                    <p key={code} className="ml-2 text-sm md:text-base">
                                        {isoToFlagEmoji(code)} {ISOcountries.getName(code, "en")}
                                    </p>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Maybe a buy/rent section? */}
        </div>
    );
}