-- CreateTable
CREATE TABLE "UserMovieSelection" (
    "id" TEXT NOT NULL,
    "userProfileId" TEXT NOT NULL,
    "movieId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "UserMovieSelection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserMovieSelection_userProfileId_order_idx" ON "UserMovieSelection"("userProfileId", "order");

-- CreateIndex
CREATE UNIQUE INDEX "UserMovieSelection_userProfileId_movieId_key" ON "UserMovieSelection"("userProfileId", "movieId");

-- AddForeignKey
ALTER TABLE "UserMovieSelection" ADD CONSTRAINT "UserMovieSelection_userProfileId_fkey" FOREIGN KEY ("userProfileId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMovieSelection" ADD CONSTRAINT "UserMovieSelection_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;
