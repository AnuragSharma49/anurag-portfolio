-- =====================================================================
-- 001_initial_schema.sql
-- Anurag Sharma Portfolio: Core tables, constraints, indexes, and RLS
-- =====================================================================

-- Enable UUID generation helper
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------
-- 1. ADMIN ALLOWLIST (Strict Authorization)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Security-definer helper so RLS policies can safely check admin status
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- Helper trigger function to auto-update updated_at columns
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------
-- 2. PROFILES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  designation TEXT NOT NULL DEFAULT '',
  short_roles TEXT[] NOT NULL DEFAULT '{}',
  intro TEXT NOT NULL DEFAULT '',
  biography TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  profile_image_path TEXT NOT NULL DEFAULT '',
  resume_path TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  github_url TEXT NOT NULL DEFAULT '',
  linkedin_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ---------------------------------------------------------------------
-- 3. PROJECTS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  technologies TEXT[] NOT NULL DEFAULT '{}',
  github_url TEXT NOT NULL DEFAULT '',
  demo_url TEXT NOT NULL DEFAULT '',
  image_path TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS projects_published_featured_idx
  ON public.projects (is_published, featured, created_at DESC);

-- ---------------------------------------------------------------------
-- 4. SKILLS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  category TEXT NOT NULL CHECK (char_length(trim(category)) > 0),
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS skills_category_order_idx
  ON public.skills (category, display_order ASC, created_at ASC);

-- ---------------------------------------------------------------------
-- 5. CERTIFICATES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  organization TEXT NOT NULL CHECK (char_length(trim(organization)) > 0),
  issue_date DATE,
  file_path TEXT NOT NULL DEFAULT '',
  file_type TEXT NOT NULL DEFAULT 'pdf' CHECK (file_type IN ('pdf', 'image')),
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS certificates_published_date_idx
  ON public.certificates (is_published, issue_date DESC NULLS LAST);

-- ---------------------------------------------------------------------
-- 6. EDUCATION
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution TEXT NOT NULL CHECK (char_length(trim(institution)) > 0),
  degree TEXT NOT NULL CHECK (char_length(trim(degree)) > 0),
  branch TEXT NOT NULL DEFAULT '',
  start_year INTEGER CHECK (start_year IS NULL OR (start_year >= 1990 AND start_year <= 2100)),
  end_year INTEGER CHECK (end_year IS NULL OR (end_year >= 1990 AND end_year <= 2100)),
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT education_year_range_check
    CHECK (start_year IS NULL OR end_year IS NULL OR end_year >= start_year)
);

-- ---------------------------------------------------------------------
-- 7. MESSAGES (Strictly Private — Inserts via Edge Function only)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_name TEXT NOT NULL CHECK (char_length(trim(visitor_name)) BETWEEN 2 AND 120),
  visitor_email TEXT NOT NULL CHECK (char_length(trim(visitor_email)) BETWEEN 5 AND 254),
  subject TEXT NOT NULL CHECK (char_length(trim(subject)) BETWEEN 3 AND 200),
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 10 AND 5000),
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS messages_is_read_created_idx
  ON public.messages (is_read, created_at DESC);

-- ---------------------------------------------------------------------
-- 8. BLOG POSTS (Optional future feature)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  slug TEXT NOT NULL UNIQUE CHECK (char_length(trim(slug)) > 0),
  content TEXT NOT NULL DEFAULT '',
  thumbnail_path TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS blog_posts_published_created_idx
  ON public.blog_posts (published, created_at DESC);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- admin_users: users can only inspect their own membership row
DROP POLICY IF EXISTS "admin_users_read_self" ON public.admin_users;
CREATE POLICY "admin_users_read_self"
  ON public.admin_users FOR SELECT
  USING (auth.uid() = user_id);

-- profiles: public read, admin write
DROP POLICY IF EXISTS "profiles_public_read" ON public.profiles;
CREATE POLICY "profiles_public_read"
  ON public.profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "profiles_admin_insert" ON public.profiles;
CREATE POLICY "profiles_admin_insert"
  ON public.profiles FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update"
  ON public.profiles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "profiles_admin_delete" ON public.profiles;
CREATE POLICY "profiles_admin_delete"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- projects: public reads published only, admin reads & writes all
DROP POLICY IF EXISTS "projects_public_read_published" ON public.projects;
CREATE POLICY "projects_public_read_published"
  ON public.projects FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "projects_admin_insert" ON public.projects;
CREATE POLICY "projects_admin_insert"
  ON public.projects FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_admin_update" ON public.projects;
CREATE POLICY "projects_admin_update"
  ON public.projects FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_admin_delete" ON public.projects;
CREATE POLICY "projects_admin_delete"
  ON public.projects FOR DELETE
  USING (public.is_admin());

-- skills: public read, admin write
DROP POLICY IF EXISTS "skills_public_read" ON public.skills;
CREATE POLICY "skills_public_read"
  ON public.skills FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "skills_admin_insert" ON public.skills;
CREATE POLICY "skills_admin_insert"
  ON public.skills FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "skills_admin_update" ON public.skills;
CREATE POLICY "skills_admin_update"
  ON public.skills FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "skills_admin_delete" ON public.skills;
CREATE POLICY "skills_admin_delete"
  ON public.skills FOR DELETE
  USING (public.is_admin());

-- certificates: public reads published only, admin reads & writes all
DROP POLICY IF EXISTS "certificates_public_read_published" ON public.certificates;
CREATE POLICY "certificates_public_read_published"
  ON public.certificates FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "certificates_admin_insert" ON public.certificates;
CREATE POLICY "certificates_admin_insert"
  ON public.certificates FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "certificates_admin_update" ON public.certificates;
CREATE POLICY "certificates_admin_update"
  ON public.certificates FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "certificates_admin_delete" ON public.certificates;
CREATE POLICY "certificates_admin_delete"
  ON public.certificates FOR DELETE
  USING (public.is_admin());

-- education: public read, admin write
DROP POLICY IF EXISTS "education_public_read" ON public.education;
CREATE POLICY "education_public_read"
  ON public.education FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "education_admin_insert" ON public.education;
CREATE POLICY "education_admin_insert"
  ON public.education FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "education_admin_update" ON public.education;
CREATE POLICY "education_admin_update"
  ON public.education FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "education_admin_delete" ON public.education;
CREATE POLICY "education_admin_delete"
  ON public.education FOR DELETE
  USING (public.is_admin());

-- messages: STRICTLY PRIVATE (no anonymous SELECT/INSERT/UPDATE/DELETE!)
-- Contact form inserts run through our protected Edge Function (service role).
DROP POLICY IF EXISTS "messages_admin_read" ON public.messages;
CREATE POLICY "messages_admin_read"
  ON public.messages FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "messages_admin_update" ON public.messages;
CREATE POLICY "messages_admin_update"
  ON public.messages FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "messages_admin_delete" ON public.messages;
CREATE POLICY "messages_admin_delete"
  ON public.messages FOR DELETE
  USING (public.is_admin());

-- blog_posts: public reads published only, admin reads & writes all
DROP POLICY IF EXISTS "blog_posts_public_read_published" ON public.blog_posts;
CREATE POLICY "blog_posts_public_read_published"
  ON public.blog_posts FOR SELECT
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "blog_posts_admin_insert" ON public.blog_posts;
CREATE POLICY "blog_posts_admin_insert"
  ON public.blog_posts FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "blog_posts_admin_update" ON public.blog_posts;
CREATE POLICY "blog_posts_admin_update"
  ON public.blog_posts FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "blog_posts_admin_delete" ON public.blog_posts;
CREATE POLICY "blog_posts_admin_delete"
  ON public.blog_posts FOR DELETE
  USING (public.is_admin());