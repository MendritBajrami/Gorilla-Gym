BEGIN;

ALTER TABLE gym_users
  ADD COLUMN IF NOT EXISTS gender TEXT NOT NULL DEFAULT '';

ALTER TABLE gym_users
  DROP CONSTRAINT IF EXISTS gym_users_gender_check;
ALTER TABLE gym_users
  ADD CONSTRAINT gym_users_gender_check CHECK (gender IN ('', 'women', 'men'));

ALTER TABLE gym_users
  DROP CONSTRAINT IF EXISTS gym_users_role_check;
ALTER TABLE gym_users
  ADD CONSTRAINT gym_users_role_check CHECK (role IN ('member', 'trainer', 'manager', 'cleaner', 'owner'));

ALTER TABLE membership_requests
  ADD COLUMN IF NOT EXISTS prospect_name TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS prospect_email TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS prospect_personal_id TEXT NOT NULL DEFAULT '';

ALTER TABLE membership_requests ALTER COLUMN member_id DROP NOT NULL;

UPDATE membership_requests
SET plan_name = regexp_replace(plan_name, '^(Women|Men)\s*\?\s*', '', 'i')
WHERE plan_name ~* '^(Women|Men)\s*\?\s*';

UPDATE memberships
SET plan_name = regexp_replace(plan_name, '^(Women|Men)\s*\?\s*', '', 'i')
WHERE plan_name ~* '^(Women|Men)\s*\?\s*';

CREATE TABLE IF NOT EXISTS api_rate_limits (
  scope TEXT NOT NULL,
  subject_hash TEXT NOT NULL,
  bucket_start TIMESTAMPTZ NOT NULL,
  hits INTEGER NOT NULL CHECK (hits > 0),
  PRIMARY KEY (scope, subject_hash)
);

COMMIT;
