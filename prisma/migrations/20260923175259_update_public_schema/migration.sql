-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "citext";

-- CreateTable
CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "username" CITEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "image" TEXT,
    "bio" TEXT,
    "mood" TEXT,
    "movieId" TEXT,
    "onboardingComplete" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Movie" (
    "id" TEXT NOT NULL,
    "tmdbId" INTEGER NOT NULL,
    "title" TEXT NOT NULL DEFAULT 'Untitled Movie',
    "imgURL" TEXT,

    CONSTRAINT "Movie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserMovieSelection" (
    "id" TEXT NOT NULL,
    "userProfileId" TEXT NOT NULL,
    "movieId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "UserMovieSelection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_FavoriteMovies" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_FavoriteMovies_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_WatchListMovies" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_WatchListMovies_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserProfile_userId_key" ON "UserProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserProfile_username_key" ON "UserProfile"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Movie_tmdbId_key" ON "Movie"("tmdbId");

-- CreateIndex
CREATE UNIQUE INDEX "UserMovieSelection_userProfileId_order_key" ON "UserMovieSelection"("userProfileId", "order");

-- CreateIndex
CREATE INDEX "_FavoriteMovies_B_index" ON "_FavoriteMovies"("B");

-- CreateIndex
CREATE INDEX "_WatchListMovies_B_index" ON "_WatchListMovies"("B");

-- AddForeignKey
ALTER TABLE "UserProfile" ADD CONSTRAINT "UserProfile_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMovieSelection" ADD CONSTRAINT "UserMovieSelection_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMovieSelection" ADD CONSTRAINT "UserMovieSelection_userProfileId_fkey" FOREIGN KEY ("userProfileId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FavoriteMovies" ADD CONSTRAINT "_FavoriteMovies_A_fkey" FOREIGN KEY ("A") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FavoriteMovies" ADD CONSTRAINT "_FavoriteMovies_B_fkey" FOREIGN KEY ("B") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WatchListMovies" ADD CONSTRAINT "_WatchListMovies_A_fkey" FOREIGN KEY ("A") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WatchListMovies" ADD CONSTRAINT "_WatchListMovies_B_fkey" FOREIGN KEY ("B") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;



-- add trigger to add userprofile on user creation

-- -- 2. Shadow DB Compatibility (Creates neon_auth schema & stub table if missing)
CREATE SCHEMA IF NOT EXISTS neon_auth;

CREATE TABLE IF NOT EXISTS neon_auth."user" (
    "id" UUID PRIMARY KEY,
    "image" TEXT,
    "name" TEXT
);

-- 5. Trigger Function: Create profile on signup
CREATE OR REPLACE FUNCTION public.create_user_profile_on_signup()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public."UserProfile" (
        "userId",
        "username",
        "image"
    )
    VALUES (
        NEW.id,
        'user_' || NEW.id::text,
        NEW.image
    )
    ON CONFLICT ("userId") DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. Trigger Function: Delete profile on user deletion
CREATE OR REPLACE FUNCTION public.delete_user_profile_on_user_delete()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM public."UserProfile" WHERE "userId" = OLD.id;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- 7. Attach Triggers
DROP TRIGGER IF EXISTS trigger_create_user_profile ON neon_auth.user;
CREATE TRIGGER trigger_create_user_profile
AFTER INSERT ON neon_auth.user
FOR EACH ROW
EXECUTE FUNCTION public.create_user_profile_on_signup();

DROP TRIGGER IF EXISTS trigger_delete_user_profile ON neon_auth.user;
CREATE TRIGGER trigger_delete_user_profile
AFTER DELETE ON neon_auth.user
FOR EACH ROW
EXECUTE FUNCTION public.delete_user_profile_on_user_delete();