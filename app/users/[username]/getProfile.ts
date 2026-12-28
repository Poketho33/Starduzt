import 'server-only'

import { cache } from "react";
import { caller } from "@/trpc/server";
import { TRPCError } from "@trpc/server";
import { notFound } from "next/navigation";

// layout and main page both need this information so let them share the cache
export const getProfile = cache(async (username: string) => {
  try {
    return await caller.user.getUserProfile({ username });
  } catch (e) {
    if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
    throw e;
  }
});