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
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'trainer', 'manager', 'owner')),
  fitness_id TEXT GENERATED ALWAYS AS ('GG-' || lpad(id::text, 8, '0')) STORED UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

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
