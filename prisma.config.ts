import "dotenv/config";
import { definePrismaConfig } from "prisma/config";
import { defineConfig as definePostgresConfig } from "@prisma/orm-postgres/config";

const config: ReturnType<typeof definePrismaConfig> = definePrismaConfig({
  orm: definePostgresConfig({
    contract: "prisma/contract.prisma",
    output: "prisma/generated/prisma8",
    db: {
      connection: process.env["DATABASE_URL_UNPOOLED"],
    },
  }),
});

export default config;