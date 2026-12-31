import { z } from "zod";

export type MergedFilm = {
  key: string;
  name: string;
  year: string;
  
  lettId?: string;
  //   tmdbId?: string;
  
  rating?: number;
  seenAt?: string;
  watchlistedAt?: string;
  favoritedAt?: string;
  ratedAt?: string;
};

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, "Invalid calendar date");

export const filmInputSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  year: z.string(),

  rating: z.int().min(1).max(10).optional(),
  seenAt: isoDateSchema.optional(),
  watchlistedAt: isoDateSchema.optional(),
  favoritedAt: isoDateSchema.optional(),
  ratedAt: isoDateSchema.optional(),

  lettId: z.string().optional(),
});