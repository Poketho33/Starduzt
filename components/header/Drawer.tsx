"use client"

import Link from "next/link";
import { CrossSVG, HomeSVG, IconSVG } from "../commonSVG";

type Props = {
    goBack: () => void;
}

export default function Drawer({goBack} : Props){
    return (
        <div className="pointer-events-auto">
            <aside className="fixed inset-y-0 left-0 z-100 flex h-dvh w-80 max-w-full flex-col gap-4 border-r-2 border-gray-600 bg-background overflow-hidden rounded-r-xl
                starting:-translate-x-full translate-x-0 transition-position duration-300
            ">
                <div className="p-4 flex justify-between items-center">
                    <div className="size-6 fill-foreground">
                        <IconSVG />
                    </div>
                    <button className="size-4 fill-none stroke-foreground/60 stroke-2" onClick={goBack}>
                        <CrossSVG />
                    </button>
                </div>

                <nav className="overflow-y-auto p-2 space-y-1 text-sm">
                    <Link href="/" onClick={goBack} className="flex gap-4 items-center hover:bg-gray-800 px-4 py-2 rounded-md">
                        <div className="size-5 fill-foreground">
                            <HomeSVG />
                        </div>
                        <p className="">Home</p>
                    </Link>
                </nav>
            </aside>

            <div className="fixed inset-y-0 left-0 z-80 flex h-dvh w-dvw bg-white/5 transition-opacity duration-300 starting:opacity-0" onClick={goBack}></div>
        </div>
    )
}