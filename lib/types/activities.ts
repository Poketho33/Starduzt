import type { Movie } from './movie';

export const zodActivityTypes = ["watchlisted", "favorited", "seen", "rewatched", "liked", "disliked"] as const;
export type activityTypes = (typeof zodActivityTypes)[number];

export type activities = {
    activities: Array<{
        type: activityTypes;
        movie: Movie;
        rewatchNumber: number | null;
    }>;
}