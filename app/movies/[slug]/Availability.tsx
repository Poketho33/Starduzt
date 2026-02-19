'use client'

import type { MovieById } from "./page";
import { trpc } from '@/trpc/client'
import ISOcountries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";
import Image from "next/image";

import WorldMap from "@/components/WorldMap";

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
    const { data, isLoading } = trpc.tmdb.getAvailability.useQuery(
        { query: movie.id },
        { enabled: !!movie.id }
    );

    if (isLoading) return <p>Loading...</p>;
    if (!data?.results) return <p>Movie is not yet available.</p>;

    const countryProviderMap = getFlatRateProviders(data.results);

    const providerMap = groupByProvider(data.results);

    return (
        <div className="px-12 lg:px-16 space-y-4">
            <div className="">
                <h2 className="font-bold">Selected services</h2>
                <div className="flex flex-row gap-x-4">
                    <div className="w-[65px] h-[65px] bg-white"></div>
                    <div className="w-[65px] h-[65px] bg-white"></div>
                    <div className="w-[65px] h-[65px] bg-white"></div>
                    <div className="w-[65px] h-[65px] bg-white"></div>
                    <div className="w-[65px] h-[65px] bg-white"></div>
                </div>
            </div>
            <div className="space-y-6 space-x-6 flex flex-row justify-between items-center">
                <div className="h-[500px] flex flex-row gap-x-8 w-full overflow-x-hidden">
                    {/* {Object.keys(data.results).map((countryCode) => {
                        const country = data.results[countryCode];

                        return (
                            <div key={countryCode} className="space-y-2">
                                <p className="font-bold">
                                    {isoToFlagEmoji(countryCode)} {ISOcountries.getName(countryCode, "en")}
                                </p>

                                {["flatrate", "buy", "rent", "free"].map((type) => {
                                    const providers = country[type as keyof typeof country];

                                    if (!providers || providers.length === 0) return null;

                                    return (
                                        <div key={type} className="ml-4">
                                            <p className="italic">{type.charAt(0).toUpperCase() + type.slice(1)}:</p>
                                            <ul className="ml-4 list-disc">
                                                {providers.map((p: any) => (
                                                    <li key={p.provider_id}>
                                                        {p.provider_name}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })} */}

                    {/* {Object.entries(providerMap).map(([providerName, countries]) => (
                        <div key={providerName}>
                            <p className="font-bold">{providerName}:</p>
                            <p className="ml-4">
                                {countries.map((code) => isoToFlagEmoji(code)).join(" ")}
                            </p>
                        </div>
                    ))} */}

                    {/* Netflix card example */}
                    <div className="p-4 border h-full w-[300px] rounded-md">
                        <div className="flex items-center gap-x-4 pb-4">
                            <Image
                                src="https://image.tmdb.org/t/p/w154/t2yyOv40HZeVlLjYsCsPHnWLk4W.jpg"
                                width={50}
                                height={50}
                                alt="Netflix logo"
                                className="rounded-md"
                            ></Image>
                            <h2 className="text-xl font-bold">Netflix ({providerMap["Netflix"]?.length})</h2>
                        </div>
                        <div className="overflow-y-auto h-[85%] space-y-1">
                            {providerMap["Netflix"]?.map((countryCode) => (
                                <div key={countryCode}>
                                    <p className="ml-4 text-md space-x-2">
                                        {isoToFlagEmoji(countryCode)}{" "}
                                        {ISOcountries.getName(countryCode, "en")}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Netflix card example */}
                    <div className="p-4 border h-full w-[300px] rounded-md">
                        <div className="flex items-center gap-x-4 pb-4">
                            <Image
                                src="https://image.tmdb.org/t/p/w154/t2yyOv40HZeVlLjYsCsPHnWLk4W.jpg"
                                width={50}
                                height={50}
                                alt="Netflix logo"
                                className="rounded-md"
                            ></Image>
                            <h2 className="text-xl font-bold">Netflix ({providerMap["Netflix"]?.length})</h2>
                        </div>
                        <div className="overflow-y-auto h-[85%] space-y-1">
                            {providerMap["Amazon Prime Video"]?.map((countryCode) => (
                                <div key={countryCode}>
                                    <p className="ml-4 text-md space-x-2">
                                        {isoToFlagEmoji(countryCode)}{" "}
                                        {ISOcountries.getName(countryCode, "en")}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    
                </div>

                <WorldMap ISOcountries={ISOcountries} countryProviderMap={countryProviderMap} secondaryColor={movie.colors.vibrant} />
            </div>
        
        </div>
      );
}