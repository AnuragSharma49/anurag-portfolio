-- 009_cricheroes.sql
-- Store optional CricHeroes profile URL (shown only on Home "Beyond Code" card)

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS cricheroes_url TEXT NOT NULL DEFAULT '';