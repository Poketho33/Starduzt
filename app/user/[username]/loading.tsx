
// update skeleton
export default function Loading() {
    return (
        <div className="pt-[150px] px-[125px] space-x-[100px] flex flex-row">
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

