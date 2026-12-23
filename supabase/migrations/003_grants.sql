-- =====================================================================
-- 003_grants.sql
-- Least-privilege table grants (RLS policies still enforce row access!)
-- =====================================================================

-- Allow API roles to use the public schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Allow RLS policies to call is_admin()
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- Public visitors (anon): READ-ONLY on public portfolio tables
-- (RLS still hides unpublished projects, certificates, and blog posts!)
GRANT SELECT ON TABLE
  public.profiles,
  public.projects,
  public.skills,
  public.certificates,
  public.education,
  public.blog_posts
TO anon;

-- Logged-in users (authenticated): table access gated strictly by is_admin() RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.projects,
  public.skills,
  public.certificates,
  public.education,
  public.blog_posts
TO authenticated;

-- Messages remain strictly private:
-- NO grant to anon! Authenticated access is gated by is_admin() RLS.
GRANT SELECT, UPDATE, DELETE ON TABLE public.messages TO authenticated;

-- admin_users: users can only read their own row via RLS
GRANT SELECT ON TABLE public.admin_users TO authenticated;