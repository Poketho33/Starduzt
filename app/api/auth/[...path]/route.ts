import { auth } from '@/lib/auth/server';


// guard against update user which can be called from the client with arbitrary values

const handlers = auth.handler();

const ALLOWED_PREFIXES = [
  '/get-session',
  '/sign-in',
  '/sign-up',
  '/sign-out',
  '/callback',
  '/error',
];

function guard<T extends (req: Request, ctx: any) => Promise<Response>>(handler: T) {
  return async (req: Request, ctx: any) => {
    const path = new URL(req.url).pathname
      .toLowerCase()
      .replace(/^\/api\/auth/, '')
      .replace(/\/+$/, '');

    const allowed = ALLOWED_PREFIXES.some(
      (p) => path === p || path.startsWith(p + '/')
    );

    if (!allowed) {
      return new Response('Not allowed', { status: 403 });
    }
    return handler(req, ctx);
  };
}

export const GET = guard(handlers.GET);
export const POST = guard(handlers.POST);
export const PUT = guard(handlers.PUT);
export const DELETE = guard(handlers.DELETE);
export const PATCH = guard(handlers.PATCH);
