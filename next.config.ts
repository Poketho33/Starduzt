import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    reactStrictMode: true,
    cacheComponents: true,
    partialPrefetching: true,

    // images: {
    //     remotePatterns: [
    //         {
    //             protocol: "https",
    //             hostname: "image.tmdb.org",
    //             pathname: "/t/p/**",
    //         },
    //         {
    //             protocol: "https",
    //             hostname: "avatars.githubusercontent.com",
    //             pathname: "/**",
    //         },
    //         {
    //             protocol: "https",
    //             hostname: "lh3.googleusercontent.com",
    //             pathname: "/**",
    //         },
    //         {
    //             protocol: "https",
    //             hostname: "img.youtube.com",
    //             pathname: "/**",
    //         },
    //     ],
    // },
};

export default nextConfig;
