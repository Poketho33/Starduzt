'use client'

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTRPC } from '@/trpc/client';
import { notFound, usePathname, useRouter, useSearchParams } from "next/navigation";
import { getValidPage } from "@/lib/types/movieSorting";
import Image from "next/image";
import Link from "next/link";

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

export default function FollowingList({ username }: Props) {
    const trpc = useTRPC();

    const router = useRouter();

    const pathname = usePathname();
    const searchParams = useSearchParams();

    // valid values have default on parse issues
    const page = getValidPage(searchParams.get("page"));

    const update = (changes: { page?: number }) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", String(changes.page ?? 1));
        router.replace(`${pathname}?${params.toString()}`);
    };

    const { data, isPending, isError, error, isPlaceholderData } = useQuery(trpc.user.getFollowing.queryOptions(
        { username, page },
        { placeholderData: keepPreviousData }
    ));

    if(isPending){
        return (
            <div className='flex flex-col space-y-4 items-center justify-center xl:items-start pt-4 xl:pt-20'>                
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-600 border-t-transparent" />
            </div>
        )
    }

    if (isError) {
        if (error.data?.code === "NOT_FOUND") notFound();
        return <div>Couldn't load following list. Please try again.</div>;
    }

    if (!data) return null;

    if (data.following.length === 0) {
        return (
            <div className="...">
                {page > 1
                    ? `No more results on page ${page}.`
                    : `${username} does not follow anyone.`
                }
            </div>
        );
    }

    return (
        <div className='flex flex-col space-y-4 items-center xl:items-start pt-4 xl:pt-20'>
            <div className="w-full flex items-center justify-center">               
                {/* Page numbering */}
                <div className="flex gap-2 text-xs sm:text-sm md:text-base">
                    {data.pageCount > 1 && getPageItems(page, data.pageCount).map((item, i) =>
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
            </div>

            <div className="bg-gray-500 w-full h-[2px]"></div>

            <div className="relative w-full">
                <div 
                    aria-busy={isPlaceholderData}
                    className={`flex flex-col gap-4 md:gap-6 transition-opacity duration-150 
                        ${isPlaceholderData ? "opacity-50" : "opacity-100"}
                    `}
                >
                    {data.following.map((item) => 
                        <Link
                            href={`/users/${encodeURIComponent(item.following!.username)}`} 
                            className="min-w-0 w-full flex items-center gap-4 md:gap-6"
                            key={item.followingId}
                        >
                            <div className="relative shrink-0 size-20 rounded-full overflow-hidden">
                                {item.following?.image ?
                                    <Image 
                                        src={item.following?.image}
                                        alt={`${item.following?.username}'s avatar`}
                                        fill
                                        unoptimized
                                    />
                                :
                                    <div className="size-full bg-gray-700"></div>
                                }
                            </div>
                            
                            <div className="">
                                <h3 className="font-bold">{item.following?.username}</h3>
                                <p className="text-sm line-clamp-2">{item.following?.bio}</p>
                            </div>
                        </Link>
                    )}
                </div>

                {/* Page numbering */}
                <div className="flex gap-2 w-full items-center justify-center pt-10">
                    {data.pageCount > 1 && getPageItems(page, data.pageCount).map((item, i) =>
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