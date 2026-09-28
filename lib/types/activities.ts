import type { Movie } from './movie';

export type activityTypes = "watchlisted" | "favorited" | "seen" | "rewatched"

export type activities = {
    activities: Array<{
        type: activityTypes;
        movie: Movie;
    }>;
}