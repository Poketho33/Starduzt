/*
  Warnings:

  - A unique constraint covering the columns `[userProfileId,order]` on the table `UserMovieSelection` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "UserMovieSelection_userProfileId_movieId_key";

-- DropIndex
DROP INDEX "UserMovieSelection_userProfileId_order_idx";

-- CreateIndex
CREATE UNIQUE INDEX "UserMovieSelection_userProfileId_order_key" ON "UserMovieSelection"("userProfileId", "order");
