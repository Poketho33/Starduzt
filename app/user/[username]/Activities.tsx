
import { slugifyMovie } from "@/lib/tmdb/slugifyMovie";
import type { activities } from "@/lib/types/activities";
import Link from "next/link";

type activityProps = {
    username: string;
} & activities;

export default function Activities({ username, activities }: activityProps) {
    function ordinal(n: number) {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
    }

    const visibleActivities = activities.slice(0, 7);

    // sentence changed based on activity
    const renderActivityText = (item: typeof activities[number]) => {
        switch (item.type) {
            case "watchlisted":
                return (
                    <p>
                        {username} added 
                        <Link href={`/movies/${slugifyMovie(item.movie.title, item.movie.tmdbId)}`} className="font-semibold  text-foreground"> {item.movie.title} </Link>
                        to their watchlist
                    </p>
                );
            case "favorited":
                return (
                    <p>
                        {username} favorited 
                        <Link href={`/movies/${slugifyMovie(item.movie.title, item.movie.tmdbId)}`} className="font-semibold  text-foreground"> {item.movie.title} </Link>
                    </p>
                );
            case "seen":
                return (
                    <p>
                        {username} watched 
                        <Link href={`/movies/${slugifyMovie(item.movie.title, item.movie.tmdbId)}`} className="font-semibold  text-foreground"> {item.movie.title} </Link>
                    </p>
                );
            case "rewatched":
                return (
                    <p>
                        {username} rewatched 
                        <Link href={`/movies/${slugifyMovie(item.movie.title, item.movie.tmdbId)}`} className="font-semibold  text-foreground"> {item.movie.title} </Link>
                        {item.rewatchNumber != null && item.rewatchNumber > 1 && <>for the {ordinal(item.rewatchNumber)} time</>}
                    </p>
                );
            default:
                return (
                    <p>
                        {username} {item.type} 
                        <Link href={`/movies/${slugifyMovie(item.movie.title, item.movie.tmdbId)}`} className="font-semibold  text-foreground"> {item.movie.title} </Link>
                    </p>
                );
        }
    };

    return (
        <ul className='space-y-4 pt-2'>
            {visibleActivities.slice(0, 6).map((item, index) => (
                <div 
                    key={index}
                    className='flex flex-row space-x-4'
                >
                    <div className="flex flex-col items-center relative">
                        <div className='w-3 h-3 rounded-full bg-secondary mt-1'></div>
                        {index !== visibleActivities.length -1 &&
                            <div className="h-[calc(100%+13px)] w-[3px] bg-secondary absolute top-2"></div>
                        }
                    </div>
                    <li className="text-sm text-gray-400 max-w-[235px]">
                        {renderActivityText(item)}
                    </li>
                </div>
            ))}
        </ul>
    )
}