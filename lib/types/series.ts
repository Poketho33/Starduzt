export type Series = {
    tmdbId: number;
    title: string;
    imgURL?: string | null;
};

export type SeriesByIdPartial = {
    id: number;
    name: string;
    backdrop_path: string | null;
    // release_date?: string;
    // runtime?: number;
    // tagline?: string;
    // popularity: number;
    // genres: Genre[];
    // colors: MovieColors;
    // belongs_to_collection: Collection | null;

    // overview?: string;
    poster_path: string | null;
};