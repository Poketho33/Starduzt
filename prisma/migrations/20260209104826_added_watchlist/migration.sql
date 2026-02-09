-- CreateTable
CREATE TABLE "_WatchListMovies" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_WatchListMovies_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_WatchListMovies_B_index" ON "_WatchListMovies"("B");

-- AddForeignKey
ALTER TABLE "_WatchListMovies" ADD CONSTRAINT "_WatchListMovies_A_fkey" FOREIGN KEY ("A") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WatchListMovies" ADD CONSTRAINT "_WatchListMovies_B_fkey" FOREIGN KEY ("B") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
