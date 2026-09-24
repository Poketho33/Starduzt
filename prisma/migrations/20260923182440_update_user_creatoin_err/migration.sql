-- AlterTable
ALTER TABLE "UserProfile" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;

CREATE OR REPLACE FUNCTION public.create_user_profile_on_signup()
RETURNS TRIGGER AS $$
DECLARE
    new_profile_id TEXT;
BEGIN
    -- 1. Log the incoming trigger payload to Server Logs
    RAISE LOG '[NEON_AUTH_TRIGGER] Trigger fired for new user. ID: %, Image: %', NEW.id, NEW.image;

    new_profile_id := gen_random_uuid()::text;

    BEGIN
        -- 2. Attempt Insertion
        INSERT INTO public."UserProfile" (
            "id",
            "userId",
            "username",
            "image"
        )
        VALUES (
            new_profile_id,
            NEW.id::text,
            'user_' || SUBSTRING(NEW.id::text FROM 1 FOR 8),
            NEW.image
        )
        ON CONFLICT ("userId") DO NOTHING;

        RAISE LOG '[NEON_AUTH_TRIGGER] Successfully inserted UserProfile % for userId %', new_profile_id, NEW.id;

    EXCEPTION WHEN OTHERS THEN
        -- 3. Log any runtime errors without crashing the transaction
        RAISE LOG '[NEON_AUTH_TRIGGER] ERROR creating profile for userId %: SQLSTATE: %, SQLERRM: %', 
            NEW.id, SQLSTATE, SQLERRM;
    END;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
