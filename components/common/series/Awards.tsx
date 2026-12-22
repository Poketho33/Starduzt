// import { trpc } from "../../trpc/client";

import { Carattere } from "next/font/google";

const carattere = Carattere({
    subsets: ["latin"],
    weight: "400",
    display: "swap",
});

type MovieTabsProps = {
    movieId: number;
};

export default function Awards({ movieId }: MovieTabsProps) {
    return (
        <div className="p-8 bg-tertiary">
            <div className="flex flex-col justify-center items-center">
                <h2 className={`font-bold text-3xl md:text-4xl lg:text-5xl ${carattere.className}`}>Awards</h2>
                <p className="text-sm md:text-base">coming soon...</p>
            </div>
        </div>
    );
}
