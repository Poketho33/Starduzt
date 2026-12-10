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


// Context is called for every request
export async function createTRPCContext(): Promise<Context> {
  // try catch necessary since cookie refresh is attempted during render
  // try {
  //   const { data, error } = await auth.getSession();
  //   if (error || !data?.session || !data?.user) return { user: null, session: null };
  //   return { user: data.user, session: data.session };
  // } catch (err) {
  //   console.error("createTRPCContext error:", err);
    return { user: null, session: null };
  // }
}

const t = initTRPC.context<Context>().create();

// const isAuthed = t.middleware(({ ctx, next }) => {
//   try {
//     const { data, error } = await auth.getSession();
//     if (error || !data?.session || !data?.user) return { user: null, session: null };
//     return { user: data.user, session: data.session };
//   } catch (err) {
//     console.error("createTRPCContext error:", err);
//     return { user: null, session: null };
//   }
//   if (!ctx.user) {
//     throw new TRPCError({
//       code: "UNAUTHORIZED",
//       message: "Not authenticated",
//     });
//   }
//   return next({ ctx: { user: ctx.user, session: ctx.session, } });
// });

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
