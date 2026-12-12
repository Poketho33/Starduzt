import { createTRPCRouter } from '@/trpc/init';

import { userRouter } from "./user.router";
import { tmdbRouter } from "./tmdb.router";
import { settingsRouter } from "./settings.router";

export const appRouter = createTRPCRouter({
  user: userRouter,
  tmdb: tmdbRouter,
  settings: settingsRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
