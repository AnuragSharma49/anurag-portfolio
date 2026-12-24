-- 008_dynamic_social_links.sql
-- Store unlimited dynamic social media & app links managed from /admin/profile

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS social_links JSONB NOT NULL DEFAULT '[]'::jsonb;