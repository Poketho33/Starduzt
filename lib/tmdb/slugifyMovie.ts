

export function slugifyMovie(title: string, year: string, id: number): string {
    return `${title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-{2,}/g, "-")}-${year}-${id}`;
}