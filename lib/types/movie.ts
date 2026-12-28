export type Movie = {
    tmdbId: number;
    title: string;
    imgURL?: string | null;
};


export type Genre = {
    id: number;
    name: string;
};

export type Collection = {
    id: number;
    name: string;
    parts: {
        id: number;
        title: string;
        release_date: string;
        poster_path: string;
    }[];
};

export type TMDBVideo = {
    key: string;
    site: string;
    type: string;
    official: boolean;
    name: string;
};

export type MovieColors = {
    vibrant: string;
    darkMuted: string;
};

// movie by id (TMDB) type
export type Credits = {
    cast: Array<{
        id: number;
        credit_id: string;
        name: string;
        character: string;
        profile_path?: string;
    }>;
    crew: Array<{
        id: number;
        credit_id: string;
        name: string;
        job: string;
        profile_path?: string;
    }>;
};

export type MovieLogoPartial = {
    file_path: string;
    aspect_ratio: number;
}; 

export type MovieLogo = MovieLogoPartial & {
    width: number;
    height: number;
    iso_639_1: string | null;
    vote_average: number;
};

export type MovieByIdPartial = {
    id: number;
    title: string;
    backdrop_path: string | null;
    release_date?: string;
    runtime?: number;
    tagline?: string;
    popularity: number;
    genres: Genre[];
    colors: MovieColors;
    belongs_to_collection: Collection | null;

    overview?: string;
    poster_path: string | null;
};

export type MovieById = MovieByIdPartial & {
    images?: {
        logos?: MovieLogo[];
    };
    credits?: Credits;
    videos: TMDBVideo[];
};