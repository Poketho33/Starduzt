
export type ProviderItem = {
    id: number;
    name: string;
    imageUrl?: string | null;
}

// can be changed if a provider is missing
export const biggestFlatrateProviders: ProviderItem[] = [
    { id: 8,    name: "Netflix",            imageUrl: "https://image.tmdb.org/t/p/w154/rK1KljqmbvO9HQa1PBFLILWah72.png"},
    { id: 119,  name: "Amazon Prime Video", imageUrl: "https://image.tmdb.org/t/p/w154/gMZdpavHmxFNnLpMHwVxfqeux2g.png"},
    { id: 1899, name: "HBO Max",            imageUrl: "https://image.tmdb.org/t/p/w154/skypuy7SXuugIQeYg0IglmzoKaS.png" },
    { id: 337,  name: "Disney Plus",        imageUrl: "https://image.tmdb.org/t/p/w154/5eZ872CghnHFLB1j8grszbrx0dx.png" },
    { id: 531,  name: "Paramount Plus",     imageUrl: "https://image.tmdb.org/t/p/w154/pkx3klJlwW5JdtaulvDx6hDNtch.png" },
    { id: 15,   name: "Hulu",               imageUrl: "https://image.tmdb.org/t/p/w154/44uAnmSqvA4yBOdbPWN8YgQHjWm.png" },
    { id: 350,  name: "Apple TV",           imageUrl: "https://image.tmdb.org/t/p/w154/9icYBfYFcwgCbky5VdGUIKJ4C5i.png" },
] as const;