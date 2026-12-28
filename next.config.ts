import type { NextConfig } from "next";

// const isDev = process.env.NODE_ENV === 'development'

// const cspHeader = `
//     default-src 'self';
//     script-src 'self'${isDev ? " 'unsafe-eval'" : ''};
//     style-src 'self';
//     img-src 'self' blob: data:;
//     font-src 'self';
//     object-src 'none';
//     base-uri 'self';
//     form-action 'self';
//     frame-ancestors 'none';
//     upgrade-insecure-requests;
// `

const nextConfig: NextConfig = {
    reactStrictMode: true,
    cacheComponents: true,
    partialPrefetching: true,

    // SRI fails as of now because of inline scripts, but seems like there is a pull request that could fix this
    // experimental:{
    //     sri:{
    //         algorithm: 'sha256',
    //     }
    // },
    // async headers() {
    //     return [
    //     {
    //         source: '/(.*)',
    //         headers: [
    //         {
    //             key: 'Content-Security-Policy',
    //             value: cspHeader.replace(/\n/g, ''),
    //         },
    //         ],
    //     },
    //     ]
    // },
};

export default nextConfig;
