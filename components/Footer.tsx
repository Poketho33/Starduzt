import Link from "next/link";

export default function Footer() {



    return (
        <div className="min-h-[400px] bg-background relative overflow-hidden p-12 lg:px-16 border-t-2">
            <div className="flex flex-row justify-between">

                <div className="w-[200px]">
                    <p className="">link</p>
                    <p className="">link</p>
                    <p className="">link</p>
                    <p className="">link</p>
                </div>
            </div>

            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="absolute bottom-0 left-0 fill-tertiary">
                <path 
                    d="M0,192L60,208C120,224,240,256,360,245.3C480,235,600,181,720,181.3C840,181,960,235,1080,218.7C1200,203,1320,117,1380,74.7L1440,32L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
                >
                </path>
            </svg>

            <p className="absolute bottom-2 left-0 text-sm w-full text-center">© All Rights Reserved | 2026</p>
        </div>
    )
}