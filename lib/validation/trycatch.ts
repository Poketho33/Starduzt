import "server-only";

import { TRPCError } from "@trpc/server";

export async function runProcedure<T>(
  fn: () => Promise<T>,
  fallbackMessage = "Unexpected server error"
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof TRPCError) {
      throw error;
    }

    console.error({
        code: "INTERNAL_SERVER_ERROR",
        message: error instanceof Error ? error.message : fallbackMessage,
        cause: error,
    });

    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: fallbackMessage,
    });
  }
}