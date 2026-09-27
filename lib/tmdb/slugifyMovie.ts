

export function slugifyMovie(title: string, id: number): string {
    console.log(title);

    return `${title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-{2,}/g, "-")
        .replace(/^-+|-+$/g, "")
    }-${id}`;
}