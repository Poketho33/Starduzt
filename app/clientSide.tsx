'use client'

import { useState } from "react"


export default function ClientSide(){


    return (
        <div className="flex flex-col items-center gap-2">
            <p className="font-notable text-xl md:text-2xl">Find what you're looking for</p>
            <div className="flex gap-2 w-full max-w-3xl">
                <p className="p-2 bg-secondary rounded-xl font-bold">All</p> 
                <input type="text" className='w-full bg-foreground text-background rounded-md px-1' />
            </div>
            <p className="text-gray-400 pt-2">Or go directly to</p>
            <div className="flex flex-row gap-4">
                <button className="p-2 bg-secondary rounded-xl font-bold">Movies</button>
                <button className="p-2 bg-secondary rounded-xl font-bold">Shows</button>
                <button className="p-2 bg-secondary rounded-xl font-bold">People</button>
                <button className="p-2 bg-secondary rounded-xl font-bold">Community</button>
                <button className="p-2 bg-secondary rounded-xl font-bold">Lists</button>
            </div>
        </div>
    )
} 