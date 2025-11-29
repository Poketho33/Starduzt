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
        <div className="fixed inset-0 z-50 bg-black flex flex-col overflow-y-auto">
          <button
            onClick={() => setSearch(false)}
            className="text-white p-4 text-xl self-end"
          >
            ✕
          </button>
          
          <div className="flex justify-center">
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
