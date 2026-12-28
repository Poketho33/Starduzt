import 'server-only'

import Header from "../components/header/Header";
import Footer from "../components/Footer";

import type { Metadata } from 'next';
import "./globals.css";
import type { ReactNode } from 'react';
import { TRPCReactProvider } from "@/trpc/client";

// fonts
import { Notable } from 'next/font/google';
import { connection } from 'next/server';

const notable = Notable({
  variable: "--font-notable",
  subsets: ["latin"],
  weight: ["400"]
})


export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.starduzt.dev"),
  title: {
    default: "Starduzt",
    template: "%s | Starduzt",
  },
  description: "Track and share the movies and series you've seen, loved and want to watch. Starduzt is free and open-source with no login required.",
  keywords: ["Starduzt", "Movies", "Movie", "Series", "Tracker", "Sharing", "Rate", "Favorite", "Profile", "Open-source", "Free", "FOSS"],
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
    },
  },
  openGraph: {
    siteName: "Starduzt",
    type: "website",
    url: "https://starduzt.dev/",
    images: [
      {
        url: "https://starduzt.dev/icon.svg",
        width: 600,
        height: 600,
        alt: "Starduzt icon",
      },
    ],
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  category: "website",
};

export const instant = false
export default async function RootLayout({ children }: { children: ReactNode }) {
  await connection();

  return (
    <html lang="en">
      <body
        className={`${notable.variable} antialiased`}
      >
        <TRPCReactProvider>
          <div className="min-h-screen flex flex-col">
            <Header/>
            <main className="flex-1">{children}</main>
            <Footer/>
          </div>
        </TRPCReactProvider>
      </body>
    </html>
  );
}