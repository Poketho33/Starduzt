import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/server';

const authProxy = auth.middleware({ loginUrl: '/login' });

export default async function proxy(request: NextRequest, ...rest: any[]) {
  const { pathname } = request.nextUrl;

  // Protected routes requiring authentication
  if (pathname === '/settings' || pathname === '/me') {
    const res = await (authProxy as any)(request, ...rest);
    // if the auth proxy redirected, return that as-is
    if (res && res.status >= 300 && res.status < 400) return res;
  }

  // CSP
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const isDev = process.env.NODE_ENV === 'development'
  
  // unsafe inline is set for style src attr since otherwise images are broken, but maybe remove this at a later moment
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''};
    style-src 'self' 'nonce-${nonce}';
    style-src-attr 'unsafe-inline';
    img-src 'self' data: blob: https://image.tmdb.org https://img.youtube.com https://avatars.githubusercontent.com https://lh3.googleusercontent.com https://h2zleukcj3l5m2ju.public.blob.vercel-storage.com/avatars/;
    font-src 'self';
    frame-src https://www.youtube-nocookie.com;
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
`
  // Replace newline characters and spaces
  const contentSecurityPolicyHeaderValue = cspHeader
    .replace(/\s{2,}/g, ' ')
    .trim()

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', contentSecurityPolicyHeaderValue);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', contentSecurityPolicyHeaderValue);
  return response;
}

export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};