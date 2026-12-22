
export type MediaItem = {
    tmdbId: number;
    title: string;
    imgURL?: string | null;
};

export const zodMediaItemType = ["movie", "series"] as const;
export type MediaItemType = (typeof zodMediaItemType)[number];

export const MediaItemTypeMapToLink: Record<MediaItemType, string> = {
    movie: "movies",
    series: "series"
}