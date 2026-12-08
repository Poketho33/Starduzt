-- Change user data before insert to db
CREATE OR REPLACE FUNCTION public.format_auth_user_before_insert()
RETURNS TRIGGER AS $$
BEGIN
    NEW.name := LOWER(LEFT('user-' || gen_random_uuid()::text, 30));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_format_auth_user_before_insert ON neon_auth.user;

CREATE TRIGGER trigger_format_auth_user_before_insert
BEFORE INSERT ON neon_auth.user
FOR EACH ROW
EXECUTE FUNCTION public.format_auth_user_before_insert();


-- Make user profile on user signup
CREATE OR REPLACE FUNCTION public.create_profile_after_signup()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public."UserProfile" ("id", "userId", "username", "image", "createdAt", "updatedAt")
    VALUES (
        gen_random_uuid()::uuid,
        NEW.id::uuid,
        NEW.name,
        NEW.image,
        now(),
        now()
    )
    ON CONFLICT ("userId") DO NOTHING;

    RETURN NEW;
EXCEPTION WHEN OTHERS THEN
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_create_profile_after_signup ON neon_auth.user;

CREATE TRIGGER trigger_create_profile_after_signup
AFTER INSERT ON neon_auth.user
FOR EACH ROW
EXECUTE FUNCTION public.create_profile_after_signup();