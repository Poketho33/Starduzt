

export default function Loading() {
    return (
        <div className="flex flex-col gap-6 md:gap-8 items-center xl:items-start pt-4 xl:pt-0">
            <div className="flex flex-col md:flex-row items-center md:items-end justify-between w-full gap-6">
                <div className="flex flex-row space-x-8 mt-4 text-gray-300">
                    <div className="w-10 h-6 bg-gray-800 rounded-md md:w-15 md:h-10 animate-pulse"></div>
                    <div className="w-10 h-6 bg-gray-800 rounded-md md:w-15 md:h-10 animate-pulse"></div>

                </div>

                {/* obsession sizing */}
                <div className="min-w-10 w-10 md:min-w-15 md:w-15 aspect-2/3"></div>
            </div>

            {/* personal selection */}
            <div>
                <p className="font-notable pb-4 text-lg md:text-2xl">Personal selection</p>
                <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                </div>
            </div>

            {/* favorites */}
            <div>
                <p className="font-notable pb-4 text-lg md:text-2xl">Favorites</p>
                <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                </div>
            </div>

            {/* watchlist */}
            <div>
                <p className="font-notable pb-4 text-lg md:text-2xl">Watchlist</p>
                <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                </div>
            </div>

            {/* recent */}
            <div>
                <p className="font-notable pb-4 text-lg md:text-2xl">Recently watched</p>
                <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                    <div className="min-w-25 w-25 md:min-w-30 md:w-30 lg:min-w-40 lg:w-40 2xl:min-w-45 2xl:w-45 aspect-2/3 rounded-md bg-gray-800 animate-pulse"></div>
                </div>
            </div>
        </div>
    )
}

