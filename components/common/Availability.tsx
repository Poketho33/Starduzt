'use client'

import type { MovieByIdPartial } from "@/lib/types/movie";
import { trpc } from '@/trpc/client';
import { useMemo, useState } from "react";
import Image from "next/image";

import { biggestFlatrateProviders, ProviderItem } from "@/lib/types/availability";

import ISOcountries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import { polyfillCountryFlagEmojis } from "country-flag-emoji-polyfill";

polyfillCountryFlagEmojis();
ISOcountries.registerLocale(en);

type MovieTabsProps = {
    movie: MovieByIdPartial;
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


export default function Availability({ movie }: MovieTabsProps) {
    const [selected, setSelected] = useState<number[]>([8]);

    const { data, isLoading } = trpc.tmdb.getAvailability.useQuery(
        { query: movie.id },
        { enabled: !!movie.id }
    );

    
    const { countriesById, extraProviders } = useMemo(() => {
        const { countriesById, extraProvidersUnsorted } = groupProviders(data?.results);

        const extraProviders = extraProvidersUnsorted
            .sort((a, b) => (countriesById[b.id]?.length ?? 0) - (countriesById[a.id]?.length ?? 0));
        
        // console.log(countriesById); 
        // console.log(extraProviders); 
        return { countriesById, extraProviders };
    }, [data]);
    
    
    if (isLoading) return <p className="">Loading...</p>
    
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
        <div className="space-y-8 mx-[100px] pb-8">
            {/* providers */}
            <div className="flex flex-col space-y-2">            
                <p className="text-sm text-gray-400">Popular streaming services</p>
                
                <div className="flex justify-between">
                    <div>
                        {biggestFlatrateProviders.map((provider) => {
                            const isSelected = selected.includes(provider.id);
                            const count = countriesById[provider.id]?.length ?? 0;

                            return (
                                <button
                                    key={provider.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() => toggle(provider.id)}
                                    className={count === 0 ? "opacity-50 mx-1" : "mx-1"}
                                >
                                    {provider.imageUrl ? (
                                        <Image
                                            src={provider.imageUrl}
                                            alt={provider.name}
                                            width={65}
                                            height={65}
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

                    <button className="bg-secondary p-3 rounded-full h-[55px] font-semibold mx-4" onClick={() => setSelected([])}>Deselect all</button>
                </div>

                <div className="space-y-1">                    
                    <p className="text-sm text-gray-400">All streaming services with this movie</p>
                    {extraProviders.map((provider) => {
                        const isSelected = selected.includes(provider.id);
                        const count = countriesById[provider.id]?.length ?? 0;

                        return (
                            <button
                                key={provider.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => toggle(provider.id)}
                                className={count === 0 ? "opacity-40 mx-1" : "mx-1"}
                            >
                                {provider.imageUrl ? (
                                    <Image
                                        src={provider.imageUrl}
                                        alt={provider.name}
                                        width={65}
                                        height={65}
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
            </div>

            {selected.length === 0 && (
                <p className="text-center opacity-60">Select a streaming service.</p>
            )}

            {selected.length > 0 && availableSelected.length === 0 && (
                <p className="text-center opacity-60">
                    Not available on any of the selected services.
                </p>
            )}

            {/* one card per selected provider */}
            <div className="flex flex-row gap-4 mx-10 overflow-x-auto">
                {availableSelected.map((provider) => {
                    const countries = countriesById[provider.id];
                    return (
                        <div key={provider.id} className="p-4 border-2 border-gray-600 h-[600px] w-[350px] shrink-0 rounded-md">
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
                                <h2 className="text-xl font-bold">
                                    {provider.name} ({countries.length})
                                </h2>
                            </div>
                            <div className="overflow-y-scroll h-[500px] pb-4 space-y-2">
                                {countries.map((code) => (
                                    <p key={code} className="ml-4 text-md">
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