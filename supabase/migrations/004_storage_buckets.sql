-- =====================================================================
-- 004_storage_buckets.sql
-- Storage buckets, server-side file limits, MIME rules, and RLS policies
-- =====================================================================

-- 1. Create / update the 4 portfolio storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'profile-images',
    'profile-images',
    true,
    2097152, -- 2 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'project-images',
    'project-images',
    true,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'certificates',
    'certificates',
    true,
    10485760, -- 10 MB
    ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'resumes',
    'resumes',
    true,
    5242880, -- 5 MB
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Storage RLS Policies (storage.objects already has RLS enabled in Supabase)

-- Anyone can read/download public portfolio files
DROP POLICY IF EXISTS "portfolio_storage_public_read" ON storage.objects;
CREATE POLICY "portfolio_storage_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes'));

-- ONLY admin can upload new files
DROP POLICY IF EXISTS "portfolio_storage_admin_insert" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    public.is_admin()
    AND bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
  );

-- ONLY admin can replace/update files
DROP POLICY IF EXISTS "portfolio_storage_admin_update" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_update"
  ON storage.objects FOR UPDATE
  USING (
    public.is_admin()
    AND bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
  )
  WITH CHECK (
    public.is_admin()
    AND bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
  );

-- ONLY admin can delete files
DROP POLICY IF EXISTS "portfolio_storage_admin_delete" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_delete"
  ON storage.objects FOR DELETE
  USING (
    public.is_admin()
    AND bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
  );