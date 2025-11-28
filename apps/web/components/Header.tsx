"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react"
import SearchMovie from './SearchMovie'

export default function Header() {
  const { data: session } = useSession();

  const [search, setSearch] = useState(false);

  return (
    <>
      {search ? (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <button
            onClick={() => setSearch(false)}
            className="text-white p-4 text-xl self-end"
          >
            ✕
          </button>
          
          <div className="flex-1 flex justify-center items-center">
            <SearchMovie />
          </div>
        </div>
      
      ) : (

      <header className="w-full shadow-md py-4 px-8">
        <nav className="flex justify-between items-center">
          <Link href="/" className="text-xl font-bold text-gray-800 hover:text-blue-600 transition-colors">
            Superblog
          </Link>
          <div className="flex items-center space-x-4">
            <button onClick={() => setSearch(true)}>search</button>
            {session ? (
              <>
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-500">
                    <div>{session.user?.email}</div>
                  </div>
                  <button
                    onClick={() => signOut()}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                  >
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              <Link href="/login" className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition">
                Sign In
              </Link>
            )}
          </div>
        </nav>
      </header>
      )}
    </>
  );
}
