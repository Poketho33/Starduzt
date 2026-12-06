import type { Movie } from './movie';

export const zodActivityTypes = ["watchlisted", "favorited", "seen", "rating"] as const;
export type activityTypes = (typeof zodActivityTypes)[number];
export type returnActivityTypes = [...(typeof zodActivityTypes), "rewatched"][number];

export type activities = {
    activities: Array<{
        type: returnActivityTypes;
        types: returnActivityTypes[] | null;
        movie: Movie;
        rewatchNumber: number | null;
        rating: number | null;
    }>;
}