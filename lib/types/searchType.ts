export const zodSearchType = ["user", "movie", "series"] as const;
export type searchType = (typeof zodSearchType)[number];