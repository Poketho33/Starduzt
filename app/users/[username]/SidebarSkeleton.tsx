
export default function SidebarSkeleton() {
    return (
        <div className="xl:max-w-[275px] w-full">
            <div className='flex flex-row xl:flex-col justify-between items-center xl:items-start space-x-10 w-full'>
                <div className='w-full'>
                    <div className='flex flex-row xl:flex-col items-center xl:items-start gap-6 xl:gap-0 pb-2 xl:pb-0'>
                        <div className='relative w-[125px] xl:w-full aspect-square rounded-full bg-gray-700 animate-pulse'></div>
                        <div className="xl:mt-6 w-[70%] h-[35px] bg-gray-700 rounded-md animate-pulse"></div>
                    </div>
                    <div className="w-full h-[50px] bg-gray-700 rounded-md mt-1 animate-pulse"></div>

                    <div className="flex flex-row space-x-1 my-4 text-gray-300">
                        <p className="text-sm">- follower</p>
                        <p className="">⋅</p>
                        <p className="text-sm">- following</p>
                    </div>                    
                </div>
            </div>


            <div className="xl:mt-12">
                <p className="text-sm font-semibold">Recent Activity</p>
            </div>
        </div>
    )
}
