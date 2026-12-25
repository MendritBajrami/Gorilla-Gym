BEGIN;

CREATE SCHEMA IF NOT EXISTS stafi;

CREATE TABLE IF NOT EXISTS stafi.managers (
  user_id BIGINT PRIMARY KEY REFERENCES public.gym_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stafi.trainers (
  user_id BIGINT PRIMARY KEY REFERENCES public.gym_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stafi.cleaners (
  user_id BIGINT PRIMARY KEY REFERENCES public.gym_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admins (
  user_id BIGINT PRIMARY KEY REFERENCES public.gym_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO stafi.managers (user_id)
SELECT id FROM public.gym_users WHERE role = 'manager'
ON CONFLICT DO NOTHING;

INSERT INTO stafi.trainers (user_id)
SELECT id FROM public.gym_users WHERE role = 'trainer'
ON CONFLICT DO NOTHING;

INSERT INTO stafi.cleaners (user_id)
SELECT id FROM public.gym_users WHERE role = 'cleaner'
ON CONFLICT DO NOTHING;

INSERT INTO public.admins (user_id)
SELECT id FROM public.gym_users WHERE role = 'owner'
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.sync_gym_user_role_tables()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  DELETE FROM stafi.managers WHERE user_id = NEW.id AND NEW.role <> 'manager';
  DELETE FROM stafi.trainers WHERE user_id = NEW.id AND NEW.role <> 'trainer';
  DELETE FROM stafi.cleaners WHERE user_id = NEW.id AND NEW.role <> 'cleaner';
  DELETE FROM public.admins WHERE user_id = NEW.id AND NEW.role <> 'owner';

  IF NEW.role = 'manager' THEN
    INSERT INTO stafi.managers (user_id) VALUES (NEW.id) ON CONFLICT DO NOTHING;
  ELSIF NEW.role = 'trainer' THEN
    INSERT INTO stafi.trainers (user_id) VALUES (NEW.id) ON CONFLICT DO NOTHING;
  ELSIF NEW.role = 'cleaner' THEN
    INSERT INTO stafi.cleaners (user_id) VALUES (NEW.id) ON CONFLICT DO NOTHING;
  ELSIF NEW.role = 'owner' THEN
    INSERT INTO public.admins (user_id) VALUES (NEW.id) ON CONFLICT DO NOTHING;
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS gym_users_sync_role_tables ON public.gym_users;
CREATE TRIGGER gym_users_sync_role_tables
AFTER INSERT OR UPDATE OF role ON public.gym_users
FOR EACH ROW EXECUTE FUNCTION public.sync_gym_user_role_tables();

COMMIT;
