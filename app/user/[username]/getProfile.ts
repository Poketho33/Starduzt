// layout and main page both need this information so let them share the cache

import 'server-only'

import { cache } from "react";
import { trpc } from "@/trpc/server";
import { TRPCError } from "@trpc/server";
import { notFound } from "next/navigation";

export const getProfile = cache(async (username: string) => {
  try {
    return await trpc.user.getUserProfile({ username });
  } catch (e) {
    if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
    throw e;
  }
});