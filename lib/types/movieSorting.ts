
export const zodMovieSortingOrderTypes = ["seenAt_desc", "favoritedAt_desc"] as const;
export type movieSortingOrderTypes = (typeof zodMovieSortingOrderTypes)[number];

export const zodMovieSortingSelectTypes = ["seen", "favorited"] as const;
export type movieSortingSelectTypes = (typeof zodMovieSortingSelectTypes)[number];

export function isOrderType(value: string): value is movieSortingOrderTypes {
  return (zodMovieSortingOrderTypes as readonly string[]).includes(value);
}

export function isSelectItemType(value: string): value is movieSortingSelectTypes {
  return (zodMovieSortingSelectTypes as readonly string[]).includes(value);
}

export function parseSelectValues(param: string | string[]): string[] {
  const rawList = Array.isArray(param) ? param : [param];
  return rawList.flatMap((entry) => entry.split(",")).filter(Boolean);
}

export function isUniqueSelectTypes( values: readonly string[] ): values is movieSortingSelectTypes[] {
  const seen = new Set<string>();

  for (const item of values) {
    if (!isSelectItemType(item)) return false;
    if (seen.has(item)) return false;
    seen.add(item);
  }

  return true;
}