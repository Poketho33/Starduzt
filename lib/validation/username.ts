import { z } from "zod";
import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from 'obscenity';

export const matcher = new RegExpMatcher({
	...englishDataset.build(),
	...englishRecommendedTransformers,
});

const RESERVED = new Set(["admin", "api", "settings", "login", "logout", "signup", "me", "profile"]);

// maybe should allow '.'
// maybe should allow more scripts / languages than latin, it just
// maybe should disallow similar characters across scripts for impersonation, but this doesn't seem like a big issue

export const usernameSchema = z
    .string()
    .normalize("NFKC")
    .trim()
    .min(1, "Username is required")
    .max(30, "Username should not exceed 30 characters")
    .regex(/^[\p{Script=Latin}0-9\-\u2800-\u28FF]{1,30}$/u, 'Username must be 1-30 latin characters with no spaces or special characters')
    .refine((s) => !RESERVED.has(s.toLowerCase()), "That username is reserved")
    .refine((s) => !matcher.hasMatch(s), "That username was flagged as containing a bad word")


export const getProfileWithUsernameSchema = z
    .string()
    .normalize("NFKC")
    .trim()
    .min(1, "Username is required")
    .max(30, "Username should not exceed 30 characters")
    .regex(/^[\p{Script=Latin}0-9\-\u2800-\u28FF]{1,30}$/u, 'Username must be 1-30 latin characters with no spaces or special characters')
    .refine((s) => !RESERVED.has(s.toLowerCase()), "That username is reserved")
    // .refine((s) => !matcher.hasMatch(s), "That username was flagged as containing a bad word")