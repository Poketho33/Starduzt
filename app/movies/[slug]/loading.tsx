
// update skeleton
export default function Loading() {
    return (
        <div className="relative">
            <div className="w-full h-[650px] absolute inset-0 bg-gray-800"></div>

            <div
                className="relative h-[650px] p-8 pb-6 flex flex-col justify-end"
                style={{
                    backgroundImage:
                        `linear-gradient(to right, var(--background) 20%, rgba(0,0,0,0) 60%)`,
                }}
            >
                <div className="w-[400px] h-[100px] bg-gray-700 rounded-md animate-pulse"></div>

                <div className="flex flex-row gap-2 items-center justify-start my-2">
                    <p className="">
                        - • -
                    </p>
                </div>

                <div className="w-[400px] h-[40px] bg-gray-700 rounded-md animate-pulse"></div>
                {/* buttons skeleton */}
                <div className="my-5 relative flex gap-x-4">
                    <div className="w-[45px] h-[45px] bg-gray-700 rounded-md animate-pulse"></div>
                    <div className="w-[45px] h-[45px] bg-gray-700 rounded-md animate-pulse"></div>
                    <div className="w-[45px] h-[45px] bg-gray-700 rounded-md animate-pulse"></div>
                    <div className="w-[45px] h-[45px] bg-gray-700 rounded-md animate-pulse"></div>
                </div>
            </div>
        </div>
    )
}