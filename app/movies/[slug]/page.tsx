import 'server-only';

import { notFound, redirect } from "next/navigation";
import { trpc } from "@/trpc/server";
import Image from 'next/image';
import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';

import MovieTabs from './MovieTabs';
import ClientSide from './clientSide';


type Genre = {
    id: number;
    name: string;
};

type Collection = {
    id: number;
    name: string;
};

export type TMDBVideo = {
    key: string;
    site: string;
    type: string;
    official: boolean;
    name: string;
};

type MovieColors = {
    vibrant: string;
    darkMuted: string;
};

// movie by id (TMDB) type
type Credits = {
    cast: Array<{
        credit_id: string;
        name: string;
        character: string;
        profile_path?: string;
    }>;
    crew: Array<{
        credit_id: string;
        name: string;
        job: string;
        profile_path?: string;
    }>;
};

type MovieLogo = {
    file_path: string;
    width: number;
    height: number;
    aspect_ratio: number;
    iso_639_1: string | null;
};

type MovieByIdPartial = {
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
};

export type MovieById = MovieByIdPartial & {
    images?: {
        logos?: MovieLogo[];
    };
    credits?: Credits;
    videos: TMDBVideo[];
};

type paramsType = Promise<{ slug: string }>;

function formatRuntime(minutes?: number) {
    if (!minutes || minutes <= 0) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m.toString().padStart(2, "0")}`;
}

export default async function MoviePage({
    params,
}: {
    params: paramsType;
}) {
    const { slug } = await params;
    const parts = slug?.split("-") ?? [];
    const id = Number(parts[parts.length - 1]);
    if (isNaN(id)) return;

    const movie = await trpc.tmdb.searchMovieById({
        query: id,
    }) as MovieById;

    if (!movie) notFound();

    const year = movie.release_date
    ? movie.release_date.split("-")[0]
    : "unknown";
    const correctSlug = slugifyMovie(movie.title, movie.id);

    if (slug !== correctSlug) {
        redirect(`/movies/${correctSlug}`);
    }

    const runtimeFormatted = formatRuntime(movie.runtime);

    return (
        <div className="relative">
            {movie.backdrop_path && (
                <div className="w-full h-[650px] absolute inset-0">
                    <Image
                        src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
                        alt={`${movie.title} backdrop`}
                        fill
                        style={{ objectFit: 'cover' }}
                        priority
                        fetchPriority='high'
                    />
                    
                </div>
            )}

            <div
                className="relative h-[650px] p-8 pb-6 text-white flex flex-col justify-end"
                style={{
                    backgroundImage:
                        `linear-gradient(to right, var(--background) 20%, rgba(0,0,0,0) 60%)`,
                }}
            >
                <h1
                    className='font-bold text-6xl max-w-[620px] max-h-[200px] line-clamp-3 mb-4 pb-1 overflow-hidden'
                    style={{
                        textWrap: "pretty",
                    }}
                >
                    {movie.title}
                </h1>
                <div className="flex flex-row gap-2 items-center justify-start">
                    <p className="mr-3">
                        {year ? year : "N/A"}
                        {runtimeFormatted ? ` • ${runtimeFormatted}` : ""}
                    </p>
                    {movie.genres && movie.genres.map((genre: Genre) => (
                        <p
                            key={genre.id}
                            className="bg-secondary inline-block text-gray-100 p-[6px] rounded-lg text-[0.9rem] font-medium bg-opacity-0"
                        >
                            {genre.name}
                        </p>
                    ))}
                </div>
                <p className='max-w-[500px] font-semibold text-gray-400 mt-4'>{movie.tagline}</p>
                
                <ClientSide movie={movie}/>
            </div>

            <MovieTabs movie={movie} />
        </div>
    );
}
