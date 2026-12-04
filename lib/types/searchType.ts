export const zodSearchType = ["user", "movie"] as const;
export type searchType = (typeof zodSearchType)[number];