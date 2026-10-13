
// update skeleton
export default function Loading() {
    return (
        <div className="pt-[150px] px-[125px] space-x-[100px] flex flex-row">
            {/* Left side items */}
            <div className="max-w-[275px]">
                <div className="size-[250px] bg-gray-700 rounded-full"></div>

                <div className="w-[70%] h-[35px] bg-gray-700 rounded-md mt-6"></div>
                <div className="w-full h-[50px] bg-gray-700 rounded-md mt-1"></div>

                <div className="flex flex-row space-x-1 my-4 text-gray-300">
                    <p className="text-sm">- followers</p>
                    <p className="">⋅</p>
                    <p className="text-sm">- following</p>
                </div>

                <div className="mt-12">
                    <p className="text-sm font-semibold">Recent Activity</p>
                </div>
            </div>

            {/* Right side items */}
            <div className="flex flex-col space-y-8 w-full">
                <div className="flex flex-row justify-between items-end">
                    <div className="flex flex-row space-x-8 mt-4 text-gray-300">
                        <p className=""><span className="text-4xl font-bold">-</span> movies</p>
                        <p className=""><span className="text-4xl font-bold">-</span> series</p>
                    </div>
                </div>

                {/* <PersonalSelection movies={userProfile.personalSelection ?? []} />
                <Favorite favoriteMovies={userProfile.profileMovies.favorites ?? []} personalSelection={userProfile.personalSelection ?? []} />
                <WatchList movies={userProfile.profileMovies.watchlist ?? []} />
                <RecentActivity movies={[]}/> */}

            </div>

            <div className="">

            </div>
        </div>
    )
}

