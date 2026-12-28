export type PersonRole = { id: number; name: string; roles: string[] };

export const WRITER_JOBS = new Set(["Writer", "Screenplay", "Story"]);
export const DIRECTOR_JOBS = new Set(["Director"]);
export const PRODUCER_JOBS = new Set(["Producer"]);