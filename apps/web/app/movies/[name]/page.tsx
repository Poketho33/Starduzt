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
M0.156066 19.8547L0.165274 18.6816C0.867748 9.35932 1.21268 4.78185 3.6803 2.51023C6.06091 0.318717 10.4171 0.273287 18.976 0.184028L106.673 0H110.173C119.358 0.265598 123.378 -0.0255458 125.085 1.82104C126.83 3.70915 126.158 7.8322 126.117 17.0705L126.002 43.484L125.992 97.402L125.957 98.5746C125.955 107.431 125.954 111.948 123.695 114.252C121.342 116.652 116.542 116.652 106.742 116.652H19.2503L18.0777 116.653C-0.007658 116.653 -0.00766253 116.653 0.000325454 97.402L0.00831605 42.7416L0.000328076 42.0292C0.000326779 38.2819 0.000327349 37.627 2.95532 37.5144C1.63611 37.5562 0.949926 37.6266 0.617379 37.317C0.218063 36.9454 0.328652 36.0259 0.465437 33.8513L0.156066 19.8547ZM106.673 8.98877H95.7893L111.673 27.5L115.673 27.6217L115.62 17.3026L115.555 16.4092C115.629 12.8611 115.668 10.9812 114.75 9.97322C113.715 8.83733 111.459 9.04948 106.673 8.98877ZM81.673 9.75415H61.1618L78.673 27.6217H98.173L81.673 9.75415ZM46.673 10.5197H26.5272L44.4095 27.6217L64.173 27.9501L46.673 10.5197ZM29.673 28.3651L13.673 11C11.0724 10.786 10.5934 16.9019 10.6535 19.6227L10.8531 28.3651H29.673ZM100.673 104C93.673 104 87.173 104 87.173 104H62.673H38.173C38.173 104 32.673 104 23.173 104C13.673 104 13.673 104 13.673 90C13.673 76 13.673 76 13.673 76V62C13.673 62 13.673 58 13.673 53C13.673 48 13.673 48 21.173 48C28.673 48 64.173 48 64.173 48H87.173C87.173 48 102.673 48 107.173 48C111.673 48 111.673 48 111.673 52C111.673 56 111.673 62 111.673 62V76C111.673 76 111.673 79 111.673 91.5C111.673 104 107.673 104 100.673 104Z
`;

const MOVIE_PATH_OPEN = `
M20.8849 12.8724L21.5191 11.8854C27.0907 4.37843 29.8265 0.692288 33.1258 0.0891876C36.3088 -0.492646 40.0164 1.79495 47.3007 6.28949L121.548 52.9598L124.507 54.8286C132.132 59.9578 135.686 61.8578 136.143 64.3306C136.611 66.8589 133.841 69.9859 128.874 77.7755L126.002 84.604L125.992 138.522L125.957 139.695C125.955 148.551 125.954 153.068 123.695 155.373C121.342 157.772 116.542 157.772 106.742 157.772H19.2503L18.0777 157.773C-0.00765991 157.773 -0.00765992 157.773 0.000328064 138.522L0.00831866 83.8616L0.000328064 81.0892C0.000326767 77.3419 96.5003 82.5892 100 79.5743C98.6811 79.6161 14.3329 28.8987 14.0003 28.5892C13.601 28.2175 12.3963 26.6375 13.673 24.872L20.8849 12.8724ZM116.749 60.56L107.546 54.7486L111.092 78.8812L114.409 81.1199L119.874 72.3668L120.297 71.5767C122.253 68.6161 123.29 67.0475 123.052 65.705C122.784 64.1922 120.763 63.1669 116.749 60.56ZM95.202 47.8583L77.8594 36.9063L83.1251 61.3638L99.6126 71.7758L95.202 47.8583ZM65.2002 29.8173L48.1666 19.0604L54.1547 43.0687L70.6897 53.8991L65.2002 29.8173ZM41.2979 35.8287L37.0417 12.603C34.9572 11.0335 31.2865 15.9488 29.8846 18.2814L25.3853 25.7797L41.2979 35.8287ZM100.673 145.12C93.673 145.12 87.173 145.12 87.173 145.12H62.673H38.173C38.173 145.12 32.673 145.12 23.173 145.12C13.673 145.12 13.673 145.12 13.673 131.12C13.673 117.12 13.673 117.12 13.673 117.12V103.12C13.673 103.12 13.673 99.1199 13.673 94.1199C13.673 89.1199 13.673 89.12 21.173 89.12C28.673 89.12 64.173 89.12 64.173 89.12H87.173C87.173 89.12 102.673 89.12 107.173 89.12C111.673 89.12 111.673 89.1199 111.673 93.1199C111.673 97.1199 111.673 103.12 111.673 103.12V117.12C111.673 117.12 111.673 120.12 111.673 132.62C111.673 145.12 107.673 145.12 100.673 145.12Z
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

                    {/* <svg width="127" height="117" viewBox="0 0 127 117" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M0.156066 19.8547L0.165274 18.6816C0.867748 9.35932 1.21268 4.78185 3.6803 2.51023C6.06091 0.318717 10.4171 0.273287 18.976 0.184028L106.673 0H110.173C119.358 0.265598 123.378 -0.0255458 125.085 1.82104C126.83 3.70915 126.158 7.8322 126.117 17.0705L126.002 43.484L125.992 97.402L125.957 98.5746C125.955 107.431 125.954 111.948 123.695 114.252C121.342 116.652 116.542 116.652 106.742 116.652H19.2503L18.0777 116.653C-0.007658 116.653 -0.00766253 116.653 0.000325454 97.402L0.00831605 42.7416L0.000328076 42.0292C0.000326779 38.2819 0.000327349 37.627 2.95532 37.5144C1.63611 37.5562 0.949926 37.6266 0.617379 37.317C0.218063 36.9454 0.328652 36.0259 0.465437 33.8513L0.156066 19.8547ZM106.673 8.98877H95.7893L111.673 27.5L115.673 27.6217L115.62 17.3026L115.555 16.4092C115.629 12.8611 115.668 10.9812 114.75 9.97322C113.715 8.83733 111.459 9.04948 106.673 8.98877ZM81.673 9.75415H61.1618L78.673 27.6217H98.173L81.673 9.75415ZM46.673 10.5197H26.5272L44.4095 27.6217L64.173 27.9501L46.673 10.5197ZM29.673 28.3651L13.673 11C11.0724 10.786 10.5934 16.9019 10.6535 19.6227L10.8531 28.3651H29.673ZM100.673 104C93.673 104 87.173 104 87.173 104H62.673H38.173C38.173 104 32.673 104 23.173 104C13.673 104 13.673 104 13.673 90C13.673 76 13.673 76 13.673 76V62C13.673 62 13.673 58 13.673 53C13.673 48 13.673 48 21.173 48C28.673 48 64.173 48 64.173 48H87.173C87.173 48 102.673 48 107.173 48C111.673 48 111.673 48 111.673 52C111.673 56 111.673 62 111.673 62V76C111.673 76 111.673 79 111.673 91.5C111.673 104 107.673 104 100.673 104Z" fill="black" />
                    </svg>

                    <svg width="137" height="158" viewBox="0 0 137 158" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M20.8849 12.8724L21.5191 11.8854C27.0907 4.37843 29.8265 0.692288 33.1258 0.0891876C36.3088 -0.492646 40.0164 1.79495 47.3007 6.28949L121.548 52.9598L124.507 54.8286C132.132 59.9578 135.686 61.8578 136.143 64.3306C136.611 66.8589 133.841 69.9859 128.874 77.7755L126.002 84.604L125.992 138.522L125.957 139.695C125.955 148.551 125.954 153.068 123.695 155.373C121.342 157.772 116.542 157.772 106.742 157.772H19.2503L18.0777 157.773C-0.00765991 157.773 -0.00765992 157.773 0.000328064 138.522L0.00831866 83.8616L0.000328064 81.0892C0.000326767 77.3419 96.5003 82.5892 100 79.5743C98.6811 79.6161 14.3329 28.8987 14.0003 28.5892C13.601 28.2175 12.3963 26.6375 13.673 24.872L20.8849 12.8724ZM116.749 60.56L107.546 54.7486L111.092 78.8812L114.409 81.1199L119.874 72.3668L120.297 71.5767C122.253 68.6161 123.29 67.0475 123.052 65.705C122.784 64.1922 120.763 63.1669 116.749 60.56ZM95.202 47.8583L77.8594 36.9063L83.1251 61.3638L99.6126 71.7758L95.202 47.8583ZM65.2002 29.8173L48.1666 19.0604L54.1547 43.0687L70.6897 53.8991L65.2002 29.8173ZM41.2979 35.8287L37.0417 12.603C34.9572 11.0335 31.2865 15.9488 29.8846 18.2814L25.3853 25.7797L41.2979 35.8287ZM100.673 145.12C93.673 145.12 87.173 145.12 87.173 145.12H62.673H38.173C38.173 145.12 32.673 145.12 23.173 145.12C13.673 145.12 13.673 145.12 13.673 131.12C13.673 117.12 13.673 117.12 13.673 117.12V103.12C13.673 103.12 13.673 99.1199 13.673 94.1199C13.673 89.1199 13.673 89.12 21.173 89.12C28.673 89.12 64.173 89.12 64.173 89.12H87.173C87.173 89.12 102.673 89.12 107.173 89.12C111.673 89.12 111.673 89.1199 111.673 93.1199C111.673 97.1199 111.673 103.12 111.673 103.12V117.12C111.673 117.12 111.673 120.12 111.673 132.62C111.673 145.12 107.673 145.12 100.673 145.12Z" fill="black" />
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
                            fill-rule="evenodd" clip-rule="evenodd"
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
