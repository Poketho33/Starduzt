import { trpc } from "@/trpc/client";

import MovieCard from "@/components/MovieCard";
import Image from "next/image";

type MovieTabsProps = {
    slug: string;
};

export default function PersonalSelection({ slug }: MovieTabsProps) {
    // trpc call to get favorite movies

    return (
        <div className="">

            {/* Personal Selection */}
            <p className="font-bold pb-4">Your personal selection</p>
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