'use client'

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTRPC } from '@/trpc/client';
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { getValidPage, getValidOrder, getValidSelectValues } from "@/lib/types/movieSorting";
    
import { ExtendedMediaCard } from "@/components/MediaCard";
import { AddToSelectionButton, ChangeOrderButton } from "@/components/MovieListButtons";

type Props = {
    username: string;
}

// gets 1 ... page -1, page, page +1 ...  lastPage
function getPageItems(page: number, pageCount: number): (number | "…")[] {
  const pages = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((p) => p >= 1 && p <= pageCount)
    .sort((a, b) => a - b);

  const items: (number | "…")[] = [];
  pages.forEach((p, i) => {
    const prev = pages[i - 1];
    if (prev !== undefined) {
      if (p - prev === 2) items.push(prev + 1); // gap of one page: show it, not "…"
      else if (p - prev > 2) items.push("…");
    }
    items.push(p);
  });
  return items;
}

export default function MovieList({ username }: Props) {
    const trpc = useTRPC();

    const pathname = usePathname();
    const searchParams = useSearchParams();

    // valid values have default on parse issues
    const page = getValidPage(searchParams.get("page"));
    const order = getValidOrder(searchParams.get("order"));
    const select = getValidSelectValues(searchParams.getAll("select"));

    const update = (changes: { page?: number; order?: string; select?: string[] }) => {
        const params = new URLSearchParams(searchParams.toString());
        if (changes.order) params.set("order", changes.order);
        if (changes.select) {
            params.delete("select");
            changes.select.forEach((s) => params.append("select", s));
        }
        params.set("page", String(changes.page ?? 1));
        window.history.pushState(null, "", `${pathname}?${params.toString()}`);
    };

    const { data, isPending, isPlaceholderData } = useQuery(trpc.user.getUserProfileMovies.queryOptions(
        { username, page, select, order },
        { placeholderData: keepPreviousData }
    ));

    if(isPending){
        return (
            <div className='flex flex-col space-y-4 items-center justify-center xl:items-start pt-4 xl:pt-20'>                
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-600 border-t-transparent" />
            </div>
        )
    }

    if(!data?.movies) notFound();

    return (
        <div className='flex flex-col space-y-4 items-center xl:items-start pt-4 xl:pt-20'>
            <div className="flex justify-between w-full max-w-[90vw]">
                {/* Chosen selection */}
                <div className="flex items-center gap-2">
                    <AddToSelectionButton alreadySelected={select} updateOnClick={update} />
                    {select.map((s) => 
                        <div key={s} className="hidden md:flex text-xs sm:text-sm md:text-base h-6 md:h-8 px-2 bg-secondary rounded-lg flex items-center gap-2">
                            <p className="font-bold">{s}</p>
                        </div>
                    )}
                </div>
                
                {/* Page numbering */}
                <div className="flex gap-2 text-xs sm:text-sm md:text-base">
                    {getPageItems(page, data.pageCount).map((item, i) =>
                        item === "…" ? (
                            <span key={`gap-${i}`} className="flex items-center justify-center size-6 md:size-8 text-gray-400">
                                …
                            </span>
                        ) : (
                            <button
                                key={item}
                                aria-label={`Select page ${item}`}
                                onClick={() => update({ page: item })}
                                aria-current={item === page ? "page" : undefined}
                                className={`size-6 md:size-8 rounded-md font-bold ${item === page ? "bg-secondary" : "bg-gray-700 hover:bg-tertiary transition-colors duration-150"}`}
                            >
                                {item}
                            </button>
                        )
                    )}
                </div>

                {/* Order by */}
                <div className="flex gap-2 items-center text-xs sm:text-sm md:text-base">
                    <p className="hidden md:block">sort by:</p>
                    <ChangeOrderButton initialOrder={order} updateOnClick={update} />
                </div>
            </div>

            <div className="bg-gray-500 w-full h-[2px]"></div>

            <div className="relative w-full">
                <div 
                    aria-busy={isPlaceholderData}
                    className={`grid grid-cols-4 md:grid-cols-6 gap-2 md:gap-4 transition-opacity duration-150 
                        ${isPlaceholderData ? "opacity-50" : "opacity-100"}
                    `}
                >
                    {data.movies.map((item) => 
                        <div 
                            className="min-w-0 w-full"
                            key={item.movie.tmdbId}
                        >

                            <ExtendedMediaCard
                                mediaItemType="movie" 
                                mediaItem={item.movie}
                                rating={item.rating ?? 0}
                                favorited={item.favorite}
                                seenCount={item.seenCount}
                                size="sm"
                            />
                        </div>
                    )}
                </div>

                {/* Page numbering */}
                <div className="flex gap-2 w-full items-center justify-center pt-10">
                    {getPageItems(page, data.pageCount).map((item, i) =>
                        item === "…" ? (
                        <span key={`gap-${i}`} className="flex items-center justify-center size-6 md:size-8 text-gray-400">
                            …
                        </span>
                        ) : (
                        <button
                            key={item}
                            onClick={() => update({ page: item })}
                            aria-current={item === page ? "page" : undefined}
                            className={`size-8 rounded-md font-bold ${item === page ? "bg-secondary" : "bg-gray-700"}`}
                        >
                            {item}
                        </button>
                        )
                    )}
                </div>

                {/* spinner overlay */}
                <div
                    className={`pointer-events-none absolute inset-0 flex justify-center pt-24 transition-opacity duration-200 
                        ${isPlaceholderData ? "opacity-100 delay-700 visible" : "opacity-0 invisible"}
                    `}
                >
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-400 border-t-transparent" />
                </div>
            </div>
        </div>
    )
}