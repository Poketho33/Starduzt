"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useState } from "react"
import Image from "next/image";

import SearchMovie from './SearchMovie'
import { slugifyUsername } from '@/lib/user/slugifyUsername';


export default function Header() {
  const {
    data: session,
    isPending,
    // error, //error object
    // refetch //refetch the session
  } = authClient.useSession()

  const [search, setSearch] = useState(false);

  return (
    <>
      {search ? (
        <div className="fixed inset-0 z-50 bg-black flex flex-row justify-end items-start overflow-y-auto">
          <SearchMovie onClose={() => setSearch(false)} />
          
          <button
            onClick={() => setSearch(false)}
            className="text-white text-xl absolute top-4 right-8"
          >
            ✕
          </button>
        </div>
      
      ) : (

          <header className="w-full py-4 px-8 fixed z-40" >
            <nav className="flex justify-between items-center">
              <Link href="/" className="text-xl font-bold text-gray-800 hover:text-blue-600 transition-colors">
                Superblog
              </Link>
              <div className="flex items-center space-x-4 bg-secondary px-4 py-2 rounded-full 
                              shadow-[5px_5px_10px_rgba(0,0,0,0.15)]"
              >
                <button onClick={() => setSearch(true)} className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    height="20"
                    width="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14.9536 14.9458L21 21" />
                    <path d="M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" />
                  </svg>
                </button>
                {isPending ? 
                  (
                    <div className="h-[30px] w-[30px] bg-background rounded-full"></div>
                  ) :
                  (session ? (
                    <>
                      <div className="flex items-center space-x-4">
                        <Link className="text-sm text-gray-500" href={`/user/${slugifyUsername(session.user.name)}`}>
                          {session.user?.image && 
                            <Image
                              src={session.user?.image}
                              width={30}
                              height={30}
                              alt="user profile icon"
                            />
                          }

                          {/* <div>{session.user?.email}</div> */}
                        </Link>
                      </div>
                    </>
                  ) : (
                    <Link href="/login" className="border border-foreground text-white px-4 py-2 rounded-lg hover:bg-tertiary transition-all duration-300">
                      Sign In
                    </Link>
                  )
                )}
              </div>
        </nav>
      </header>
      )}
    </>
  );
}
