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
                <h2 className={`font-bold text-[3rem] ${carattere.className}`}>Awards</h2>
                <p>coming soon...</p>
            </div>
        </div>
    );
}
