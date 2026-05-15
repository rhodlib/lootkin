-- Add upgrades column to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS upgrades JSONB DEFAULT '{}'::jsonb;
