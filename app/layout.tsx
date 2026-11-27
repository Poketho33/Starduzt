import 'server-only'

import Header from "../components/header/Header";
import Footer from "../components/Footer";
import Providers from "./providers";

import type { Metadata } from 'next';
import "./globals.css";
import type { ReactNode } from 'react';
import { connection } from 'next/server'

// fonts
import { Notable } from 'next/font/google';

const notable = Notable({
  variable: "--font-notable",
  subsets: ["latin"],
  weight: ["400"]
})


export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://starduzt.vercel.app"),
  title: {
    default: "Starduzt",
    template: "%s | Starduzt",
  },
  description: "Track and share the movies you've seen, loved and want to watch.",
  openGraph: {
    siteName: "Starduzt",
    type: "website",
  },
};

export const instant = false;
export default async function RootLayout({ children }: { children: ReactNode }) {
  // force all pages to be dynamic for csp to work
  await connection();

  return (
    <html lang="en">
      <body
        className={`${notable.variable} antialiased`}
      >
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Header/>
            <main className="flex-1">{children}</main>
            <Footer/>
          </div>
        </Providers>
      </body>
    </html>
  );
}