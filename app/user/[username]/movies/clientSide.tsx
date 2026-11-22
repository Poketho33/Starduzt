'use client'

import { keepPreviousData } from "@tanstack/react-query";
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { trpc } from "@/trpc/client";
import { getValidPage, getValidOrder, getValidSelectValues } from "@/lib/types/movieSorting";
    
import MovieCard from "@/components/MovieCard";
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

    const { data, isPending, isPlaceholderData } = trpc.user.getUserProfileMovies.useQuery(
        { username, page, select, order },
        { placeholderData: keepPreviousData }
    );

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
            <div className="flex justify-between w-full">
                {/* Chosen selection */}
                <div className="flex items-center gap-2">
                    <AddToSelectionButton alreadySelected={select} updateOnClick={update} />
                    {select.map((s) => 
                        <div key={s} className="h-8 px-2 bg-secondary rounded-lg flex items-center gap-2">
                            <p className="font-bold">{s}</p>
                        </div>
                    )}
                </div>
                
                {/* Page numbering */}
                <div className="flex gap-2">
                    {getPageItems(page, data.pageCount).map((item, i) =>
                        item === "…" ? (
                            <span key={`gap-${i}`} className="grid size-8 place-items-center text-gray-400">
                                …
                            </span>
                        ) : (
                            <button
                                key={item}
                                aria-label={`Select page ${item}`}
                                onClick={() => update({ page: item })}
                                aria-current={item === page ? "page" : undefined}
                                className={`size-8 rounded-md font-bold ${item === page ? "bg-secondary" : "bg-gray-700 hover:bg-tertiary transition-colors duration-150"}`}
                            >
                                {item}
                            </button>
                        )
                    )}
                </div>

                {/* Order by */}
                <div className="flex gap-2 items-center">
                    <p className="">sort by:</p>
                    <ChangeOrderButton initialOrder={order} updateOnClick={update} />
                </div>
            </div>

            <div className="bg-gray-500 w-full h-[2px] min-w-[750px]"></div>

            <div className="relative">
                <div 
                    aria-busy={isPlaceholderData}
                    className={`grid grid-cols-6 gap-4 transition-opacity duration-150 
                        ${isPlaceholderData ? "opacity-50" : "opacity-100"}
                    `}
                >
                    {data.movies.map((item) => 
                        <div key={item.movie.tmdbId}>
                            <MovieCard movie={item.movie} size="md" />

                            <div className="flex flex-row items-center justify-start mt-2 pl-1">
                                {item.favorite &&
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height={20 / 55 * 52} viewBox="-2 -2 60 58"
                                        className="fill-gray-400"
                                    >
                                        <path
                                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                                        />
                                    </svg>
                                }
                                {item.rating === "liked" &&
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                                        className="fill-gray-400"
                                    >
                                        <path
                                            d="M13.3323 9.26598L13.995 5.22142L13.9047 3.24752C13.9047 2.8 13.5 2.3 12.8126 2.11093L12.6676 2.06435C12.3 1.95 11.9 1.99 11.6742 2.13239C11.35 2.28 11.1 2.55 10.9938 2.94989L10.5181 4.78374C10.3 5.6 10.1 6.1 9.86195 6.46262C9.3 7.4 8.7 7.9 8.13688 8.43769L6.69814 9.67749C6.25 10.06 6.07 10.6 6.12561 11.0844L6.93777 20.4771C7 21.3 7.75 22 8.59635 22H13.245C16.726 22 19.697 19.574 20.2696 16.265L20.9752 12.1852C21.15 11.166 20.368 10.2342 19.3348 10.2342H14.1537C13.6 10.2342 13.2 9.8 13.3323 9.26598Z M3 10.2342L3 21.5127L3.9716 21.4707Z"
                                        />
                                    </svg>
                                }
                                {item.rating === "disliked" &&
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                                        className="fill-gray-400"
                                    >
                                        <path
                                            d="M13.3323 14.734L13.995 18.7786L13.9047 20.7525C13.9047 21.2 13.5 21.7 12.8126 21.8891L12.6676 21.9356C12.3 22.05 11.9 22.01 11.6742 21.8676C11.35 21.72 11.1 21.45 10.9938 21.0501L10.5181 19.2163C10.3 18.4 10.1 17.9 9.86195 17.5374C9.3 16.6 8.7 16.1 8.13688 15.5623L6.69814 14.3225C6.25 13.94 6.07 13.4 6.12561 12.9156L6.93777 3.5229C7 2.7 7.75 2 8.59635 2H13.245C16.726 2 19.697 4.426 20.2696 7.735L20.9752 11.8148C21.15 12.834 20.368 13.7658 19.3348 13.7658H14.1537C13.6 13.7658 13.2 14.2 13.3323 14.734Z M3 13.7658L3 2.4873L3.9716 2.5293Z"
                                        />
                                    </svg>
                                }
                            </div>
                        </div>
                    )}
                </div>

                {/* Page numbering */}
                <div className="flex gap-2 w-full items-center justify-center pt-10">
                    {getPageItems(page, data.pageCount).map((item, i) =>
                        item === "…" ? (
                        <span key={`gap-${i}`} className="grid size-8 place-items-center text-gray-400">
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