-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "citext";

-- AlterTable
ALTER TABLE "user" ALTER COLUMN "name" SET DATA TYPE CITEXT;
