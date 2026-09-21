import MovieCard from "@/components/MovieCard";

type MovieTabsProps = {
    movies: Array<{
        id: string;
        tmdbId: number;
        title: string;
        imgURL?: string | null;
    }>;
};

export default function RecentActivity({ movies }: MovieTabsProps) {

    return (
        <div className="">
            <p className="font-bold pb-4">Recently watched movies</p>
            <p className="">Coming Soon...</p>

        </div>
    );
}