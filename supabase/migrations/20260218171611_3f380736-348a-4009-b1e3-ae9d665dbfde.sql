ALTER TABLE profiles ADD COLUMN verified_at timestamptz DEFAULT NULL;
ALTER TABLE profiles ADD COLUMN verified_expires_at timestamptz DEFAULT NULL;