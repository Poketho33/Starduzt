"use client"

// |  poster  | backdrop |  still   | profile  |   logo   |
// | :------: | :------: | :------: | :------: | :------: |
// | -------- | -------- | -------- |    w45   |    w45   |
// |    w92   | -------- |    w92   | -------- |    w92   |
// |   w154   | -------- | -------- | -------- |   w154   |
// |   w185   | -------- |   w185   |   w185   |   w185   |
// | -------- |   w300   |   w300   | -------- |   w300   |
// |   w342   | -------- | -------- | -------- | -------- |
// |   w500   | -------- | -------- | -------- |   w500   |
// | -------- | -------- | -------- |   h632   | -------- |
// |   w780   |   w780   | -------- | -------- | -------- |
// | -------- |  w1280   | -------- | -------- | -------- |
// | original | original | original | original | original | 


// backdrops
// 1920 isn't an official size but it seems to work well enough and this means no "original"
const BACKDROP_SIZES = [300, 780, 1280, 1920];

function resolveSizeBackdrop(requestedWidth: number): string {
    // accept a smaller size due to device pixel ratio
    const match = BACKDROP_SIZES.find((s) => s >= requestedWidth * 0.6);
    return match ? `w${match}` : "w1920";
}

export const imageLoaderBackdrop = ({ src, width } : {src: string, width: number}) => {
    const size = resolveSizeBackdrop(width);
    const path = src.startsWith("/") ? src : `/${src}`;
    return `https://image.tmdb.org/t/p/${size}${path}`;
}


// posters
const POSTER_SIZES = [92, 154, 185, 342, 500, 780];

function resolveSizePoster(requestedWidth: number): string {
    const match = POSTER_SIZES.find((s) => s >= requestedWidth * 0.6);
    return match ? `w${match}` : "w780";
}

export const imageLoaderPoster = ({ src, width } : {src: string, width: number}) => {
    const size = resolveSizePoster(width);
    const path = src.startsWith("/") ? src : `/${src}`;
    return `https://image.tmdb.org/t/p/${size}${path}`;
}


// logos: don't need logos as they are not shown on smaller screens so just take w500

// profiles: don't need profiles as can always use w185