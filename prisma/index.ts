import 'dotenv/config';
// import { PrismaClient } from './generated/prisma/client';
// import { PrismaNeon } from '@prisma/adapter-neon';
import { neonConfig } from '@neondatabase/serverless';

import postgres from "@prisma/orm-postgres/runtime"; 
import type { Contract } from "../generated/prisma8/contract.js"; 
import contractJson from "../generated/prisma8/contract.json" with { type: "json" };

import { Temporal } from "@js-temporal/polyfill";

if (!(globalThis as any).Temporal) {
  (globalThis as any).Temporal = Temporal;
}

neonConfig.poolQueryViaFetch = true;

// declare global {
//   var prisma: PrismaClient | undefined
// }

// const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });

// export const prisma = global.prisma || new PrismaClient({ adapter });

// if (process.env.NODE_ENV !== 'production') { global.prisma = prisma; }

export const db = postgres<Contract>({ url: process.env.DATABASE_URL!, contractJson }); 