
import { IconsListSVG } from "@/components/commonSVG";
import { slugifyMovie } from "@/lib/tmdb/slugifyMovie";
import type { activities } from "@/lib/types/activities";
import Link from "next/link";

type activityProps = {
    username: string;
} & activities;

function ordinal(n: number) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

const list = new Intl.ListFormat("en", { style: "long", type: "conjunction" });

export default function Activities({ username, activities }: activityProps) {

    return (
        <ul className='space-y-4 pt-2'>
            {activities.map((item, index) => (
                <li 
                    key={index}
                    className='flex flex-row space-x-4'
                >
                    <div className="flex flex-col items-center relative">
                        <div className='w-3 h-3 rounded-full bg-secondary mt-1'></div>
                        {index !== activities.length -1 &&
                            <div className="h-[calc(100%+13px)] w-[3px] bg-secondary absolute top-2"></div>
                        }
                    </div>

                    {item.type === "rating" &&
                        <div className="text-sm text-gray-400">
                            {`${username} rated `}
                            {item.movie &&
                                <Link href={`/movies/${slugifyMovie(item.movie.title, item.movie.tmdbId)}`} className="font-semibold  text-foreground">
                                    {item.movie.title} 
                                </Link>
                            }
                            {item.series &&
                                <Link href={`/series/${slugifyMovie(item.series.title, item.series.tmdbId)}`} className="font-semibold  text-foreground">
                                    {item.series.title} 
                                </Link>
                            }
                            {" "}
                            <span className="inline-flex items-center select-none">
                                <IconsListSVG rating={item.rating ?? 0} size="sm" />
                            </span>
                        </div>
                    }

                    {item.type !== "rating" && 
                        <p className="text-sm text-gray-400">
                            {`${username} ${list.format(
                                (item.types ?? [item.type]).map((t) => (t === "seen" ? "watched" : t)) // replace seen with watched
                            )} `}
                            {item.movie &&
                                <Link href={`/movies/${slugifyMovie(item.movie.title, item.movie.tmdbId)}`} className="font-semibold  text-foreground">
                                    {item.movie.title}
                                </Link>
                            }
                            {item.series &&
                                <Link href={`/series/${slugifyMovie(item.series.title, item.series.tmdbId)}`} className="font-semibold  text-foreground">
                                    {item.series.title}
                                </Link>
                            }
                            {item.type === "rewatched" && ` for the ${ordinal(item.rewatchNumber!)} time`}
                        </p>
                    }

                </li>
            ))}
        </ul>
    )
}