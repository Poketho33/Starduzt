import { Genre, MovieColors } from "./movie";

export type Series = {
    tmdbId: number;
    title: string;
    imgURL?: string | null;
};

export type SeriesByIdPartial = {
    id: number;
    name: string;
    backdrop_path: string | null;
    first_air_date?: string;
    last_air_date?: string;
    number_of_seasons?: number;
    tagline?: string;
    popularity: number;
    genres: Genre[];
    colors: MovieColors;
    created_by: {
        id: number;
        name: string;
    }[];

    overview?: string;
    poster_path: string | null;
};


export type SeriesCredits = {
    cast: Array<{
        id: number;
        name: string;
        roles: {
            character: string;
        }[];
        profile_path?: string;
    }>;
    crew: Array<{
        id: number;
        name: string;
        jobs: {
            job: string;
        }[];
        profile_path?: string;
    }>;
};