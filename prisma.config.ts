import "dotenv/config";
import { definePrismaConfig } from "prisma/config";
import { defineConfig as ormConfig, postgres18, postgresDriver } from "@prisma/orm-postgres/config";
import citext from "@prisma/orm-postgres-contrib/citext/control"; 


const config: ReturnType<typeof definePrismaConfig> = definePrismaConfig({
  orm: ormConfig({
    contract: {
      path: "./prisma/contract.prisma",
      requiredCapabilities: [...postgres18, ...postgresDriver],
    },
    extensions: [citext], 
    db: {
      connection: process.env["DATABASE_URL"]!,
    },
  }),
});

export default config;