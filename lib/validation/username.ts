import { z } from "zod";

const RESERVED = new Set(["admin", "api", "settings", "login", "logout", "signup", "me", "profile"]);

export const usernameSchema = z
    .string()
    .trim()
    .min(1, "Username is required")
    .max(30, "Username should not exceed 30 characters")
    .normalize("NFKC")
    .regex(/^[\p{L}\p{N}.\-\u2800-\u28FF]{1,30}$/u, 'Username must be 1-30 characters with no spaces or special characters')
    .refine((s) => !s.startsWith(".") && !s.endsWith("."), "Username can't start or end with a dot")
    .refine((s) => !RESERVED.has(s.toLowerCase()), "That username is reserved")