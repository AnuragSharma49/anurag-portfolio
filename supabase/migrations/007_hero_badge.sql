-- 007_hero_badge.sql
-- Make the Home Hero badge pill editable from /admin/profile

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS hero_badge TEXT NOT NULL DEFAULT 'B.Tech Artificial Intelligence · MITS Gwalior';