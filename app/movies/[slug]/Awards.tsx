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
        <div className={`p-8 flex justify-center ${carattere.className } bg-tertiary`}>
            <h2 className="font-bold text-[3rem]">Awards</h2>
            <p>{movieId}</p>
        </div>
    );
}
