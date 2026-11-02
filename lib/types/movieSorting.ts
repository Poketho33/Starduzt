
export const zodMovieSortingOrderTypes = ["seenAt_desc"] as const;
export type movieSortingOrderTypes = (typeof zodMovieSortingOrderTypes)[number];

export const zodMovieSortingSelectTypes = ["seen", "favorited"] as const;
export type movieSortingSelectTypes = (typeof zodMovieSortingSelectTypes)[number];

export function isOrderType(value: string): value is movieSortingOrderTypes {
  return (zodMovieSortingOrderTypes as readonly string[]).includes(value);
}

export function isSelectType(value: string): value is movieSortingSelectTypes {
  return (zodMovieSortingSelectTypes as readonly string[]).includes(value);
}