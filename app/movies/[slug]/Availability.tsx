'use client'

import type { MovieById } from "./page";
import { trpc } from '@/trpc/client';
import { useMemo, useState } from "react";
import Image from "next/image";

import { biggestFlatrateProviders } from "@/lib/types/availability";

import ISOcountries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import { polyfillCountryFlagEmojis } from "country-flag-emoji-polyfill";

polyfillCountryFlagEmojis();
ISOcountries.registerLocale(en);

type MovieTabsProps = {
    movie: MovieById;
};

function isoToFlagEmoji(iso: string) {
    return iso
        .toUpperCase()
        .replace(/./g, char =>
            String.fromCodePoint(127397 + char.charCodeAt(0))
        );
}

function groupByProviderId(results: Record<string, any> = {}) {
    const map: Record<number, string[]> = {};
    for (const [countryCode, country] of Object.entries(results)) {
        for (const p of country.flatrate ?? []) {
            (map[p.provider_id] ??= []).push(countryCode);
        }
    }
    return map;
}

function groupByProvider(results: Record<string, any>) {
    const providerMap: Record<string, string[]> = {};

    Object.entries(results).forEach(([countryCode, country]) => {
        ["flatrate"].forEach((type) => {
            const providers = country[type as keyof typeof country];
            if (!providers) return;

            providers.forEach((p: any) => {
                // initialize array if needed
                if (!providerMap[p.provider_name]) providerMap[p.provider_name] = [];
                // add country code if not already there
                if (!providerMap[p.provider_name].includes(countryCode)) {
                    providerMap[p.provider_name].push(countryCode);
                }
            });
        });
    });

    return providerMap;
}

function getFlatRateProviders(results: Record<string, any>) {
    const countryProviderMap: Record<string, string[]> = {};

    Object.entries(results).forEach(([countryCode, country]) => {
        const flatrate = country.flatrate ?? [];
        if (flatrate.length > 0) {
            countryProviderMap[countryCode] = flatrate.map((p: any) => p.provider_name);
        }
    });

    return countryProviderMap;
}

export default function Availability({ movie }: MovieTabsProps) {
    const [selected, setSelected] = useState<number[]>([8]);

    const { data, isLoading } = trpc.tmdb.getAvailability.useQuery(
        { query: movie.id },
        { enabled: !!movie.id }
    );

    
    const providerMap = useMemo(() => groupByProviderId(data?.results), [data]);
    
    if (isLoading) return <p className="">Loading...</p>
    
    const toggle = (id: number) =>
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

    const selectedProviders = biggestFlatrateProviders.filter((p) =>
        selected.includes(p.id)
    );

    const availableSelected = selectedProviders.filter(
        (p) => (providerMap[p.id]?.length ?? 0) > 0
    );


    return (
        <div className="space-y-6 mx-[150px] pb-8">
            {/* provider picker */}
            <div className="flex flex-row justify-center items-center gap-10 overflow-x-scroll">
                <div className="space-y-1">
                    <p className="text-sm text-gray-400">Popular streaming services</p>

                    {biggestFlatrateProviders.map((provider) => {
                        const isSelected = selected.includes(provider.id);
                        const count = providerMap[provider.id]?.length ?? 0;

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
                                        width={80}
                                        height={80}
                                        className={`rounded-md border-4 ${
                                            isSelected ? "border-foreground" : "border-transparent"
                                        }`}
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

                <div className="space-y-1">                    
                    <p className="text-sm text-gray-400">All streaming services with this movie</p>
                    {biggestFlatrateProviders.map((provider) => {
                        const isSelected = selected.includes(provider.id);
                        const count = providerMap[provider.id]?.length ?? 0;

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
                                        width={80}
                                        height={80}
                                        className={`rounded-md border-4 ${
                                            isSelected ? "border-foreground" : "border-transparent"
                                        }`}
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
            <div className="flex flex-wrap gap-4">
                {availableSelected.map((provider) => {
                    const countries = providerMap[provider.id];
                    return (
                        <div key={provider.id} className="p-4 border-2 border-gray-600 h-[600px] w-[350px] rounded-md">
                            <div className="flex items-center gap-x-4 pb-4">
                                {provider.imageUrl && (
                                    <Image
                                        src={provider.imageUrl}
                                        width={50}
                                        height={50}
                                        alt={`${provider.name} logo`}
                                        className="rounded-md"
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
        </div>
    );
}