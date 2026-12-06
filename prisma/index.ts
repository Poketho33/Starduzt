import 'dotenv/config';
// import { PrismaClient } from './generated/prisma/client';
// import { PrismaNeon } from '@prisma/adapter-neon';
import { neonConfig } from '@neondatabase/serverless';

import postgres from "@prisma/orm-postgres/runtime"; 
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract.d.ts";
import contractJson from "./contract.json" with { type: "json" };
// import { NoCollectionClasses } from '@prisma/orm-family-sql/orm-client'; // for db inferred type issue but doesnt do anything
import citext from "@prisma/orm-postgres-contrib/citext/runtime";

neonConfig.poolQueryViaFetch = true;

// declare global {
//   var prisma: PrismaClient | undefined
// }

// const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });

// export const prisma = global.prisma || new PrismaClient({ adapter });

// if (process.env.NODE_ENV !== 'production') { global.prisma = prisma; }

export const db = postgres({
  contract: contractFromJson<Contract>(contractJson),
  url: process.env["DATABASE_URL"]!,
  extensions: [citext],
});