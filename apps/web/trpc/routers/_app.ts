import { helloRouter } from "./hello.router";
import { userRouter } from "./user.router";
import { tmdbRouter } from "./tmdb.router";
import { createTRPCRouter } from '../init';

export const appRouter = createTRPCRouter({
  hello: helloRouter,
  user: userRouter,
  tmdb: tmdbRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
