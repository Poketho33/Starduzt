import { z } from "zod";

import { matcher } from "./username";

// maybe should allow '.'
// maybe should allow more scripts / languages than latin, it just
// maybe should disallow similar characters across scripts for impersonation, but this doesn't seem like a big issue

export const inputTextSchema = z
    .string()
    .normalize("NFKC")
    .trim()
    .max(200, "Text should not exceed 200 characters")
    .regex(/^[\p{Script=Latin}0-9 .,!?'’"()\-/&:+~\-\u2800-\u28FF\n\r]{0,200}$/u, 'Text must be 0-200 latin characters with no special characters')
    .refine((s) => !matcher.hasMatch(s), "Text was flagged as containing a bad word")