// Defaults
export const DEFAULT_ORDER: movieSortingOrderTypes = "seenAt_desc";
export const DEFAULT_SELECT: movieSortingSelectTypes[] = ["seen"];
export const DEFAULT_PAGE = 1;
export const MAX_PAGE = 10_000;


// Select
export const zodMovieSortingSelectTypes = ["seen", "favorited", "watchlisted", "liked", "disliked"] as const;
export type movieSortingSelectTypes = (typeof zodMovieSortingSelectTypes)[number];

export function isSelectItemType(value: string): value is movieSortingSelectTypes {
  return (zodMovieSortingSelectTypes as readonly string[]).includes(value);
}

export function parseSelectValues(param: string | readonly string[]): string[] {
  const list = typeof param === "string" ? [param] : param;
  return list.flatMap((e) => e.split(",")).map((s) => s.trim()).filter(Boolean);
}

export function getValidSelectValues(raw: string | readonly string[] | undefined | null): movieSortingSelectTypes[] {
  if(raw && raw !== undefined) {
      const valid = new Set(parseSelectValues(raw).filter(isSelectItemType));
      const result = zodMovieSortingSelectTypes.filter((t) => valid.has(t));
      return result.length ? result : [...DEFAULT_SELECT];
  }
  return [...DEFAULT_SELECT];
}


// Order
export const orderFields = ["seenAt", "favoritedAt", "watchlistedAt", "title"] as const;
export const orderDirections = ["asc", "desc"] as const;
export type OrderField = (typeof orderFields)[number];
export type OrderDirection = (typeof orderDirections)[number];

export const zodMovieSortingOrderTypes = ["seenAt_desc", "seenAt_asc", "favoritedAt_desc", "favoritedAt_asc", 
  "watchlistedAt_desc", "watchlistedAt_asc", "title_desc", "title_asc"] as const;
export type movieSortingOrderTypes = (typeof zodMovieSortingOrderTypes)[number];

export function isOrderType(value: string): value is movieSortingOrderTypes {
  return (zodMovieSortingOrderTypes as readonly string[]).includes(value);
}

const first = (raw: string | readonly string[] | null | undefined) =>
  typeof raw === "string" ? raw : raw?.[0];

export function getValidOrder(raw: string | readonly string[] | undefined | null): movieSortingOrderTypes {
  const value = first(raw);
  if(value && isOrderType(value)) {
    return value;
  }
  return DEFAULT_ORDER;
}

export function splitOrder(order: movieSortingOrderTypes) {
  const [field, direction] = order.split("_") as [OrderField, OrderDirection];
  return { field, direction };
}

export const joinOrder = (field: OrderField, direction: OrderDirection): movieSortingOrderTypes => `${field}_${direction}`;


// Page
export const isPageParam = (v: string) => /^[1-9]\d*$/.test(v);

export function parsePageParam(v: string): number | null {
  const num = Number(v);
  return Number.isSafeInteger(num) ? num : null;
}

export function getValidPage(raw: string | readonly string[] | null | undefined): number {
  const value = first(raw);
  if (value && isPageParam(value)) {
    const n = parsePageParam(value);
    if (n !== null) return Math.min(n, MAX_PAGE);
  }
  return DEFAULT_PAGE;
}

