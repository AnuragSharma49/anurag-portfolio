-- 005_social_links.sql
-- Add editable Instagram and X (Twitter) profile links

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS instagram_url TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS x_url TEXT NOT NULL DEFAULT '';