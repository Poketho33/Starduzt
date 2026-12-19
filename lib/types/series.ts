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
    // belongs_to_collection: Collection | null;

    overview?: string;
    poster_path: string | null;
};