"use client"

export default function ProfileData(){

    return (
        <div className="flex flex-col gap-10">
            <p className="">Not yet working, coming soon...</p>
            <div className="flex gap-4">
                <button className="bg-gray-600 font-bold p-2 rounded-md max-w-40">Import data</button>
                <button className="bg-gray-600 font-bold p-2 rounded-md max-w-40">Export data</button>
            </div>

            <button className="bg-red-800 font-bold p-2 rounded-md max-w-40">Delete account</button>
        </div>
    )
}