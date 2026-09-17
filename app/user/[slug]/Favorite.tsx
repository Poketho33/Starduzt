import { trpc } from "@/trpc/client";

import { Carattere } from "next/font/google";

const carattere = Carattere({
    subsets: ["latin"],
    weight: "400",
    display: "swap",
});

type MovieTabsProps = {
    slug: string;
};

export default function Awards({ slug }: MovieTabsProps) {
    // trpc call to get favorite movies

    return (
        <div className="">
            <p className="">Your personal selection</p>
            <p>{slug}</p>

        </div>
    );
}