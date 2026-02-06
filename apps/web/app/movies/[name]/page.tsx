'use client';

import { notFound } from 'next/navigation';
import { useParams, useRouter } from "next/navigation";
import { trpc } from "../../../trpc/client";
import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';

import MovieTabs from '../../../components/MovieTabs';

import gsap from 'gsap';
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
gsap.registerPlugin(MorphSVGPlugin);
const MOVIE_PATH_CLOSED = `
M8.89979 14.9753L8.54279 16.0928L4.68387 29.5505C3.15411 34.3946 3.15411 34.3946 7.61181 35.8018L8.2834 36.0442L83.3718 57.5699L5.25832 57.5765C0.000328064 57.5732 0.000326495 57.5732 0.000328067 62.1141L0.00831604 62.8265L0.000325458 117.487C-0.00766252 136.738 -0.00766182 136.738 18.0777 136.738L19.2503 136.737H106.742C125.952 136.737 125.952 136.738 125.957 118.66L125.992 117.487L126.002 63.5689L129.654 50.8209C135.154 33.3946 135.154 33.3946 117.573 27.3676L116.456 27.0106L32.3531 2.89457C15.6541 -2.10543 15.6541 -2.10543 8.89979 14.9753ZM103.092 34.1016L113.562 37.1039C122.154 39.8946 122.154 39.8946 119.764 47.0544L119.561 47.9268L117.151 56.3327L115.085 55.7387L103.092 34.1016ZM69.7973 24.5547L88.8197 30.0093L100.813 51.6463L81.7909 46.1917L69.7973 24.5547ZM36.4963 15.0058L55.5187 20.4604L67.5124 42.0974L48.4967 36.6448L36.4963 15.0058ZM23.566 13.3709L34.2114 32.5485L16.2318 27.3947L18.636 18.987C19.3862 16.371 21.1461 12.3946 23.566 13.3709Z
`;

const MOVIE_PATH_OPEN = `
M14.8437 12.6311L14.2698 13.6543L7.79066 26.0648C5.3206 30.5038 5.3206 30.5038 9.40558 32.7763L10.0149 33.1485L83.3718 76.9997L5.25832 77.0063C0.000328064 77.003 0.000326495 77.003 0.000328067 81.5439L0.00831604 82.2563L0.000325458 136.917C-0.00766252 156.167 -0.00766182 156.167 18.0777 156.167L19.2503 156.167H106.742C125.952 156.167 125.952 156.167 125.957 138.089L125.992 136.917L126.002 82.9987L125.957 71.9632C134.84 55.9937 134.84 55.9937 118.825 46.5637L117.802 45.9899L40.2431 5.49878C24.886 -2.74827 24.886 -2.74827 14.8437 12.6311ZM103.287 50.257L112.942 55.2978C120.801 59.7548 120.801 59.7548 117.024 66.29L116.65 67.104L112.942 74.9988L108.138 71.9632L103.287 50.257ZM72.5833 34.2275L90.1256 43.3858L97.5367 66.9884L79.9945 57.8301L72.5833 34.2275ZM41.8736 18.1948L59.4158 27.3531L66.827 50.9557L49.2909 41.8007L41.8736 18.1948ZM29.5337 14.0002L36.1172 34.923L19.5363 26.2685L23.5777 18.5137C24.8372 16.1013 27.3588 12.5585 29.5337 14.0002Z
`;


type Genre = {
    id: number;
    name: string;
};

type Collection = {
    id: number;
    name: string;
};

type MovieColors = {
    vibrant: string;
    darkMuted: string;
    // darkVibrant: string | null;
    // lightVibrant: string | null;
    // muted: string | null;
    // lightMuted: string | null;
};

type MovieLogo = {
    file_path: string;
    width: number;
    height: number;
    aspect_ratio: number;
    iso_639_1: string | null;
};

export type MovieById = {
    id: number;
    title: string;
    backdrop_path: string | null;
    release_date?: string;
    runtime?: number;
    tagline?: string;
    popularity: number;
    genres: Genre[];
    colors: MovieColors;
    belongs_to_collection: Collection | null;

    overview?: string;
    poster_path: string | null;
    logos?: MovieLogo[];
};

type AnimState = "idle" | "enter" | "exit";

function formatRuntime(minutes?: number) {
    if (!minutes || minutes <= 0) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m.toString().padStart(2, "0")}`;
}

export default function MoviePage() {
    const router = useRouter();
    const params = useParams();
    const nameParam = params.name;
    const name = Array.isArray(nameParam) ? nameParam[0] : nameParam;

    const parts = name?.split("-") ?? [];
    const id = parts[parts.length - 1];
    const idNumber = Number(id);

    const searchQuery = trpc.tmdb.searchMovieById.useQuery(
        { query: idNumber },
        { enabled: !!idNumber && !isNaN(idNumber) }
    );

    // Buttons
    const [favorite, setFavorite] = useState(false);
    const [favoriteAnimation, setFavoriteAnimation] = useState<AnimState>("idle");

    // Morph ref
    const moviePathRef = useRef<SVGPathElement | null>(null);


    // Check if the slug matches the movie title and year
    useEffect(() => {
        if (!searchQuery.data) return;
        if (!name || isNaN(idNumber)) return;

        const movie: MovieById = searchQuery.data;
        const year = movie.release_date
            ? movie.release_date.split("-")[0]
            : "unknown";

        const correctSlug = `${movie.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")}-${year}-${movie.id}`;

        if (params.name !== correctSlug) {
            router.replace(`/${correctSlug}`);
        }
    }, [searchQuery.data, params.name, router, name, idNumber]);

    useEffect(() => {
        if (favoriteAnimation !== "enter" || !moviePathRef.current) return;

        const tl = gsap.timeline({
            onComplete: () => setFavoriteAnimation("idle"),
        });

        tl
            .fromTo(
                moviePathRef.current,
                { scale: 0, transformOrigin: "50% 50%" },
                { scale: 1, duration: 0.25, ease: "back.out(2)" }
            )
            .to(moviePathRef.current, {
                duration: 0.25,
                morphSVG: MOVIE_PATH_OPEN,
                ease: "power2.out",
            })
            .to({}, { duration: 0.08 }) // small pause
            .to(moviePathRef.current, {
                duration: 0.25,
                morphSVG: MOVIE_PATH_CLOSED,
                ease: "power2.inOut",
            })
            .to(moviePathRef.current, {
                scale: 0,
                duration: 0.2,
                ease: "power2.in",
            });

        // ✅ Return a proper cleanup function
        return () => {
            tl.kill();
        };
    }, [favoriteAnimation]);

    if (!name) return notFound();
    if (isNaN(idNumber)) return notFound();

    if (searchQuery.isLoading) return <p>Loading...</p>;
    if (searchQuery.error) return <p>Error: {searchQuery.error.message}</p>;
    if (!searchQuery.data) return <p>No movie found.</p>;

    const movie: MovieById = searchQuery.data;
    const year = movie.release_date
        ? movie.release_date.split("-")[0]
        : "unknown";
    const correctSlug = `${movie.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}-${year}-${movie.id}`;
    if (params.name !== correctSlug) return null;

    const releaseYear = movie.release_date
        ? new Date(movie.release_date).getFullYear()
        : null;
    const runtimeFormatted = formatRuntime(movie.runtime);

    return (
        <div className="relative">
            {movie.backdrop_path && (
                <div className="w-full max-h-[550px] absolute inset-0">
                    <Image
                        src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
                        alt={`${movie.title} backdrop`}
                        fill
                        style={{ objectFit: 'cover' }}
                        priority
                    />
                </div>
            )}

            <div
                className="relative h-[550px] p-8 pb-10 text-white flex flex-col justify-end"
                style={{
                    backgroundImage:
                        `linear-gradient(to right, var(--background) 20%, rgba(0,0,0,0) 60%)`,
                    // `linear-gradient(to right, ${movie.colors && movie.colors.darkVibrant} 20%, rgba(0,0,0,0) 80%)`,
                }}
            >
                <h1
                    className='font-bold text-6xl max-w-[420px] max-h-[200px] line-clamp-3 mb-4 pb-1 overflow-hidden'
                    style={{
                        textWrap: "pretty",
                    }}
                >
                    {movie.title}
                </h1>
                <div className="flex flex-row gap-2 items-center justify-start">
                    <p className="mr-3">
                        {releaseYear ? releaseYear : "N/A"}
                        {runtimeFormatted ? ` • ${runtimeFormatted}` : ""}
                    </p>
                    {movie.genres && movie.genres.map((genre: Genre) => (
                        <p
                            key={genre.id}
                            className="inline-block text-gray-100 p-[6px] rounded-lg text-[0.9rem] font-medium bg-opacity-0"
                            style={{ backgroundColor: movie.colors.vibrant }}
                        >
                            {genre.name}
                        </p>
                    ))}
                </div>
                <p className='font-semibold text-gray-400 mt-4'>{movie.tagline}</p>

                {/* Favorite button */}
                <div className="my-5 relative">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height={40 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute top-0 left-0
                            
                            hover:scale-[1.1] transition-scale duration-300 cursor-pointer
                            ${favoriteAnimation === "enter" ? "animate-favoritePop" : ""}    
                        `}
                        // hover:rotate-[30deg] transition-rotate
                        onClick={() => {
                            setFavorite((prev) => !prev);
                            if (!favorite) setFavoriteAnimation("enter");
                        }}
                    >
                        <path 
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                            className={`stroke-[3px] ${favorite ? "fill-yellow-400 stroke-yellow-400 " : "stroke-white"}`}
                        />
                    </svg>


                    {/* Small Stars */}
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height={15 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute -top-2 -left-4
                            ${favoriteAnimation === "enter" ? "animate-favoritePopStar_4" : "scale-0"}    
                        `}
                        fill="#FED7AA"
                    >
                        <path
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                        />
                    </svg>

                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height={10 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute -bottom-14 left-0
                            ${favoriteAnimation === "enter" ? "animate-favoritePopStar_2" : "scale-0"}   
                        `}
                        fill="#FED7AA"
                    >
                        <path
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                        />
                    </svg>

                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height={10 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute -top-3 left-7
                            ${favoriteAnimation === "enter" ? "animate-favoritePopStar_3" : "scale-0"}
                        `}
                        fill="#FED7AA"
                    >
                        <path
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                        />
                    </svg>

                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height={15 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute -bottom-11 left-10
                            ${favoriteAnimation === "enter" ? "animate-favoritePopStar_1" : "scale-0"}
                        `}
                        fill="#FED7AA"
                    >
                        <path
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                        />
                    </svg>


                    {/* Custom movie svg */}

                    {/* <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="40" height="40" viewBox="0 0 133 137"
                        className={`
                            absolute top-0 left-0
                            fill-foreground
                            ${favoriteAnimation === "enter"
                                                        ? "animate-favoritePopMovieSVG"
                                                        : "scale-0"}
                        `}
                        onAnimationEnd={() => {
                            if (favoriteAnimation === "enter") {
                                setFavoriteAnimation("idle");
                            }
                        }}
                    >
                        <path d="M8.89979 14.9753L8.54279 16.0928L4.68387 29.5505C3.15411 34.3946 3.15411 34.3946 7.61181 35.8018L8.2834 36.0442L83.3718 57.5699L5.25832 57.5765C0.000328064 57.5732 0.000326495 57.5732 0.000328067 62.1141L0.00831604 62.8265L0.000325458 117.487C-0.00766252 136.738 -0.00766182 136.738 18.0777 136.738L19.2503 136.737H106.742C125.952 136.737 125.952 136.738 125.957 118.66L125.992 117.487L126.002 63.5689L129.654 50.8209C135.154 33.3946 135.154 33.3946 117.573 27.3676L116.456 27.0106L32.3531 2.89457C15.6541 -2.10543 15.6541 -2.10543 8.89979 14.9753ZM103.092 34.1016L113.562 37.1039C122.154 39.8946 122.154 39.8946 119.764 47.0544L119.561 47.9268L117.151 56.3327L115.085 55.7387L103.092 34.1016ZM69.7973 24.5547L88.8197 30.0093L100.813 51.6463L81.7909 46.1917L69.7973 24.5547ZM36.4963 15.0058L55.5187 20.4604L67.5124 42.0974L48.4967 36.6448L36.4963 15.0058ZM23.566 13.3709L34.2114 32.5485L16.2318 27.3947L18.636 18.987C19.3862 16.371 21.1461 12.3946 23.566 13.3709Z"/>
                    </svg> */}

                    {/* <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="40" height="40" viewBox="0 0 132 157"
                        className={`
                            absolute top-0 left-0
                            fill-foreground
                            ${favoriteAnimation === "enter"
                                ? "animate-favoritePopMovieSVG"
                                : "scale-0"}
                        `}
                        onAnimationEnd={() => {
                            if (favoriteAnimation === "enter") {
                                setFavoriteAnimation("idle");
                            }
                        }}
                    >
                        <path d="M14.8437 12.6311L14.2698 13.6543L7.79066 26.0648C5.3206 30.5038 5.3206 30.5038 9.40558 32.7763L10.0149 33.1485L83.3718 76.9997L5.25832 77.0063C0.000328064 77.003 0.000326495 77.003 0.000328067 81.5439L0.00831604 82.2563L0.000325458 136.917C-0.00766252 156.167 -0.00766182 156.167 18.0777 156.167L19.2503 156.167H106.742C125.952 156.167 125.952 156.167 125.957 138.089L125.992 136.917L126.002 82.9987L125.957 71.9632C134.84 55.9937 134.84 55.9937 118.825 46.5637L117.802 45.9899L40.2431 5.49878C24.886 -2.74827 24.886 -2.74827 14.8437 12.6311ZM103.287 50.257L112.942 55.2978C120.801 59.7548 120.801 59.7548 117.024 66.29L116.65 67.104L112.942 74.9988L108.138 71.9632L103.287 50.257ZM72.5833 34.2275L90.1256 43.3858L97.5367 66.9884L79.9945 57.8301L72.5833 34.2275ZM41.8736 18.1948L59.4158 27.3531L66.827 50.9557L49.2909 41.8007L41.8736 18.1948ZM29.5337 14.0002L36.1172 34.923L19.5363 26.2685L23.5777 18.5137C24.8372 16.1013 27.3588 12.5585 29.5337 14.0002Z" />
                    </svg> */}

<svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="40" height="40" viewBox="0 0 132 157"
                        className={`
                            absolute top-0 left-0
                            fill-foreground rotate-[8deg]
                            ${favoriteAnimation === "enter"
                                ? "animate-favoritePopMovieSVG"
                                : "scale-0"}
                        `}
                        onAnimationEnd={() => {
                            if (favoriteAnimation === "enter") {
                                setFavoriteAnimation("idle");
                            }
                        }}
                    >
                        <path
                            ref={moviePathRef}
                            d={MOVIE_PATH_CLOSED}
                        />                    
                    </svg>
                </div>
            </div>

            <MovieTabs movie={movie} />
        </div>
    );
}
