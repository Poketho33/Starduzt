
import type { activities } from "@/lib/types/activities";

type activityProps = {
    username: string;
} & activities;

export default function Activities({ username, activities }: activityProps) {
    const visibleActivities = activities.slice(0, 7);

    return (
        <ul className='space-y-2 pt-2'>
            {visibleActivities.slice(0, 6).map((item, index) => (
                <div 
                    key={index}
                    className='flex flex-row space-x-4'
                >
                    <div className="flex flex-col items-center relative">
                        <div className='w-3 h-3 rounded-full bg-secondary mt-2'></div>
                        {index !== visibleActivities.length -1 &&
                            <div className="h-[calc(100%+8px)] w-1 bg-secondary absolute top-2"></div>
                        }
                    </div>
                    <li className="text-sm max-w-[215px]">
                        {`${username} ${item.type} ${item.movie?.title}`}
                    </li>
                </div>
            ))}
        </ul>
    )
}