import { Loader } from "@/components/Loader";

export default function Loading() {
    return (
        <div className="py-25 md:py-35 xl:py-40 px-8 md:px-12">
            <div className="w-full flex flex-col items-center gap-6">
                <h1 className="text-lg md:text-2xl font-bold font-notable">Settings</h1>

                <div className='flex flex-col space-y-4 items-center justify-center pt-4 xl:pt-12'>                
                    <Loader />
                </div>
            </div>
        </div>
    )
}