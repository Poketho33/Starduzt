import { trpc } from "@/trpc/client";

import MovieCard from "@/components/MovieCard";

type MovieTabsProps = {
    movies: Array<{
        imgURL: string;
    }>;
};

export default function Favorite({ movies }: MovieTabsProps) {
    // trpc call to get favorite movies

    return (
        <div className="">
            <p className="font-bold pb-4">Favorites</p>
            <div className="flex flex-row space-x-4">
                <MovieCard title="hi" poster_path="" />
                <MovieCard title="hi" poster_path="" />
                <MovieCard title="hi" poster_path="" />
                <MovieCard title="hi" poster_path="" />
                <MovieCard title="hi" poster_path="" />
            </div>

        </div>
    );
}