import { supabase } from './supabaseClient';

export const BUCKETS = {
  PROFILE_IMAGES: 'profile-images',
  PROJECT_IMAGES: 'project-images',
  CERTIFICATES: 'certificates',
  RESUMES: 'resumes',
};

export const BUCKET_RULES = {
  [BUCKETS.PROFILE_IMAGES]: {
    maxSizeMB: 2,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    label: 'JPG, PNG, or WebP image (max 2 MB)',
  },
  [BUCKETS.PROJECT_IMAGES]: {
    maxSizeMB: 5,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    label: 'JPG, PNG, or WebP image (max 5 MB)',
  },
  [BUCKETS.CERTIFICATES]: {
    maxSizeMB: 10,
    allowedTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    label: 'PDF or JPG/PNG/WebP image (max 10 MB)',
  },
  [BUCKETS.RESUMES]: {
    maxSizeMB: 5,
    allowedTypes: ['application/pdf'],
    label: 'PDF document (max 5 MB)',
  },
};

export function validateFile(file, bucket) {
  if (!file) return 'Please select a file.';
  const rule = BUCKET_RULES[bucket];
  if (!rule) return 'Unknown storage bucket.';

  if (!rule.allowedTypes.includes(file.type)) {
    return `Invalid file type. Allowed: ${rule.label}.`;
  }

  const maxBytes = rule.maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `File is too large. Maximum size is ${rule.maxSizeMB} MB.`;
  }

  return null; // Valid
}

// Converts either a stored relative path OR a full Supabase public URL back to its storage object path.
export function extractStoragePath(bucket, pathOrUrl) {
  if (!pathOrUrl) return null;
  if (!pathOrUrl.startsWith('http://') && !pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = pathOrUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(pathOrUrl.slice(idx + marker.length));
}

export function getPublicFileUrl(bucket, pathOrUrl) {
  if (!pathOrUrl) return '';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  if (!supabase) return '';
  const { data } = supabase.storage.from(bucket).getPublicUrl(pathOrUrl);
  return data?.publicUrl || '';
}

// Useful if you switch any bucket to private later
export async function getSignedFileUrl(bucket, pathOrUrl, expiresInSeconds = 3600) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const path = extractStoragePath(bucket, pathOrUrl);
  if (!path) throw new Error('Invalid file path.');

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);

  if (error) throw error;
  return data.signedUrl;
}

export async function deleteFile(bucket, pathOrUrl) {
  if (!supabase || !pathOrUrl) return;
  const path = extractStoragePath(bucket, pathOrUrl);
  if (!path) return;

  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) {
    console.warn(`Could not delete old file from ${bucket}:`, error.message);
  }
}

export async function uploadFile(bucket, file, oldPathOrUrl = '') {
  if (!supabase) throw new Error('Supabase is not configured.');

  const validationError = validateFile(file, bucket);
  if (validationError) throw new Error(validationError);

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
  const filePath = `${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
    contentType: file.type,
    cacheControl: '3600',
    upsert: false,
  });

  if (uploadError) throw uploadError;

  // Clean up previous file only AFTER the new upload succeeded
  if (oldPathOrUrl) {
    await deleteFile(bucket, oldPathOrUrl);
  }

  const publicUrl = getPublicFileUrl(bucket, filePath);
  return { path: filePath, publicUrl };
}