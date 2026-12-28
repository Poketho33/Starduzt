import "server-only";

import { TRPCError } from "@trpc/server";

export async function SearchByUrl<T>({ tmdbUrl } : { tmdbUrl: string }): Promise<T> {
    try {
        const res = await fetch(tmdbUrl, {
            method: "GET",
            headers: {
                accept: "application/json",
                Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
            },
        });

        if (!res.ok) {
            throw new TRPCError({
                code: res.status === 404 ? "NOT_FOUND" : "INTERNAL_SERVER_ERROR",
                message: `TMDb error: ${res.status} ${res.statusText}`,
            });
        }

        return (await res.json()) as T;
    } catch (error: unknown) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected TMDb API error",
        });
    }
}