import 'server-only';

import { initTRPC, TRPCError } from '@trpc/server';
import { auth } from '@/lib/auth/server';

export type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.getSession>>['data']>;
export type User = AuthSession['user'];
export type Session = AuthSession['session'];

export interface Context {
  user: User | null;
  session: Session | null;
}


// Context is called for every request, so don't include getSession
export async function createTRPCContext(): Promise<Context> {
  return { user: null, session: null };
}

const t = initTRPC.context<Context>().create();

export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;

export const baseProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(async function isAuthed({ ctx, next }) {
  let sessionData: AuthSession | null = null;

  try {
    const { data, error } = await auth.getSession();
    if (!error && data?.session && data?.user) {
      sessionData = data;
    };
  } catch (err) {
    console.error("createTRPCContext error:", err);
  }

  if (!sessionData) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Not authenticated",
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: sessionData.user,
      session: sessionData.session,
    },
  });
});
