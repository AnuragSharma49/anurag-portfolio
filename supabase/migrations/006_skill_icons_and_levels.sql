-- 006_skill_icons_and_levels.sql
-- Add optional custom icon URL and skill level (no fake defaults)

ALTER TABLE public.skills
  ADD COLUMN IF NOT EXISTS icon_url TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS level TEXT NOT NULL DEFAULT '';