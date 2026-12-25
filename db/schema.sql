CREATE TABLE IF NOT EXISTS leads (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  gender TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);

CREATE TABLE IF NOT EXISTS gym_users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  auth_user_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  gender TEXT NOT NULL DEFAULT '' CHECK (gender IN ('', 'women', 'men')),
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'trainer', 'manager', 'cleaner', 'owner')),
  fitness_id TEXT GENERATED ALWAYS AS ('GG-' || lpad(id::text, 8, '0')) STORED UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE SCHEMA IF NOT EXISTS stafi;

CREATE TABLE IF NOT EXISTS stafi.managers (
  user_id BIGINT PRIMARY KEY REFERENCES gym_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stafi.trainers (
  user_id BIGINT PRIMARY KEY REFERENCES gym_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stafi.cleaners (
  user_id BIGINT PRIMARY KEY REFERENCES gym_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admins (
  user_id BIGINT PRIMARY KEY REFERENCES gym_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO stafi.managers (user_id)
SELECT id FROM gym_users WHERE role = 'manager'
ON CONFLICT DO NOTHING;

INSERT INTO stafi.trainers (user_id)
SELECT id FROM gym_users WHERE role = 'trainer'
ON CONFLICT DO NOTHING;

INSERT INTO stafi.cleaners (user_id)
SELECT id FROM gym_users WHERE role = 'cleaner'
ON CONFLICT DO NOTHING;

INSERT INTO admins (user_id)
SELECT id FROM gym_users WHERE role = 'owner'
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

CREATE TABLE IF NOT EXISTS memberships (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  member_id BIGINT REFERENCES gym_users(id) ON DELETE CASCADE,
  plan_name TEXT NOT NULL,
  price_eur INTEGER NOT NULL CHECK (price_eur >= 0),
  starts_on DATE NOT NULL,
  ends_on DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  approved_by BIGINT REFERENCES gym_users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (ends_on >= starts_on)
);
CREATE INDEX IF NOT EXISTS memberships_member_dates_idx ON memberships (member_id, ends_on DESC);

CREATE TABLE IF NOT EXISTS staff_assignments (
  trainer_id BIGINT NOT NULL REFERENCES gym_users(id) ON DELETE CASCADE,
  member_id BIGINT NOT NULL REFERENCES gym_users(id) ON DELETE CASCADE,
  assigned_by BIGINT REFERENCES gym_users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (trainer_id, member_id)
);

CREATE TABLE IF NOT EXISTS membership_requests (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  member_id BIGINT NOT NULL REFERENCES gym_users(id) ON DELETE CASCADE,
  requested_by BIGINT NOT NULL REFERENCES gym_users(id),
  request_type TEXT NOT NULL CHECK (request_type IN ('new', 'renewal', 'upgrade')),
  plan_name TEXT NOT NULL,
  duration_days INTEGER NOT NULL CHECK (duration_days BETWEEN 1 AND 730),
  price_eur INTEGER NOT NULL CHECK (price_eur >= 0),
  note TEXT NOT NULL DEFAULT '',
  prospect_name TEXT NOT NULL DEFAULT '',
  prospect_email TEXT NOT NULL DEFAULT '',
  prospect_personal_id TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by BIGINT REFERENCES gym_users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS membership_requests_status_idx ON membership_requests (status, created_at DESC);

CREATE TABLE IF NOT EXISTS api_rate_limits (
  scope TEXT NOT NULL,
  subject_hash TEXT NOT NULL,
  bucket_start TIMESTAMPTZ NOT NULL,
  hits INTEGER NOT NULL CHECK (hits > 0),
  PRIMARY KEY (scope, subject_hash)
);

CREATE TABLE IF NOT EXISTS job_applications (
  id UUID PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('receptionist', 'cleaner', 'trainer')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  experience TEXT NOT NULL,
  cv_object_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS job_applications_created_idx ON job_applications (created_at DESC);
