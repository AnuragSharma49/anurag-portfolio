import { useEffect, useState } from 'react';
import {
  ExternalLink,
  FileText,
  Image,
  Link2,
  Loader2,
  Plus,
  Save,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { BUCKETS, deleteFile, uploadFile } from '../../lib/storageService';
import {
  DynamicSocialIcon,
  SOCIAL_PLATFORMS,
  sanitizeSocialUrl,
} from '../../components/common/SocialIcons';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';

const EMPTY_PROFILE = {
  id: null,
  name: '',
  hero_badge: '',
  designation: '',
  shortRolesText: '',
  intro: '',
  biography: '',
  location: '',
  email: '',
  github_url: '',
  linkedin_url: '',
  instagram_url: '',
  x_url: '',
  cricheroes_url: '',
  social_links: [],
  profile_image_path: '',
  resume_path: '',
};

const EMPTY_EXTRA_LINK = { platform: 'youtube', label: 'YouTube', url: '' };

export default function ManageProfile() {
  const { refreshPortfolio } = usePortfolio();
  const { showToast } = useToast();

  const [form, setForm] = useState(EMPTY_PROFILE);
  const [newLink, setNewLink] = useState(EMPTY_EXTRA_LINK);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  useEffect(() => {
    let active = true;
    supabase
      .from('profiles')
      .select('*')
      .limit(1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          showToast(error.message || 'Failed to load profile.', 'error');
        } else if (data) {
          setForm({
            id: data.id,
            name: data.name || '',
            hero_badge: data.hero_badge ?? '',
            designation: data.designation || '',
            shortRolesText: Array.isArray(data.short_roles) ? data.short_roles.join('\n') : '',
            intro: data.intro || '',
            biography: data.biography || '',
            location: data.location || '',
            email: data.email || '',
            github_url: data.github_url || '',
            linkedin_url: data.linkedin_url || '',
            instagram_url: data.instagram_url || '',
            x_url: data.x_url || '',
            cricheroes_url: data.cricheroes_url || '',
            social_links: Array.isArray(data.social_links) ? data.social_links : [],
            profile_image_path: data.profile_image_path || '',
            resume_path: data.resume_path || '',
          });
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [showToast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlatformChange = (platformId) => {
    const match = SOCIAL_PLATFORMS.find((p) => p.id === platformId);
    setNewLink((prev) => ({
      ...prev,
      platform: platformId,
      label: match ? match.label : prev.label,
    }));
  };

  const handleAddSocialLink = () => {
    const cleanUrl = sanitizeSocialUrl(newLink.url);
    if (!newLink.label.trim()) {
      showToast('Please enter a label for the link.', 'error');
      return;
    }
    if (!cleanUrl) {
      showToast('Please enter a valid URL starting with https:// or http://', 'error');
      return;
    }

    setForm((prev) => ({
      ...prev,
      social_links: [
        ...prev.social_links,
        {
          platform: newLink.platform,
          label: newLink.label.trim(),
          url: cleanUrl,
        },
      ],
    }));
    setNewLink(EMPTY_EXTRA_LINK);
    showToast('Link added — click "Save Profile" to publish live!', 'info');
  };

  const handleRemoveSocialLink = (index) => {
    setForm((prev) => ({
      ...prev,
      social_links: prev.social_links.filter((_, idx) => idx !== index),
    }));
  };

  const persistProfile = async (overrides = {}) => {
    const merged = { ...form, ...overrides };
    const cleanLinks = (Array.isArray(merged.social_links) ? merged.social_links : [])
      .map((item) => ({
        platform: String(item.platform || 'website'),
        label: String(item.label || '').trim(),
        url: sanitizeSocialUrl(item.url),
      }))
      .filter((item) => item.label && item.url);

    const payload = {
      name: merged.name.trim(),
      hero_badge: merged.hero_badge.trim(),
      designation: merged.designation.trim(),
      short_roles: merged.shortRolesText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
      intro: merged.intro.trim(),
      biography: merged.biography.trim(),
      location: merged.location.trim(),
      email: merged.email.trim(),
      github_url: merged.github_url.trim(),
      linkedin_url: merged.linkedin_url.trim(),
      instagram_url: merged.instagram_url.trim(),
      x_url: merged.x_url.trim(),
      cricheroes_url: sanitizeSocialUrl(merged.cricheroes_url),
      social_links: cleanLinks,
      profile_image_path: merged.profile_image_path,
      resume_path: merged.resume_path,
    };

    if (!payload.name) {
      throw new Error('Name is required.');
    }

    if (merged.cricheroes_url.trim() && !payload.cricheroes_url) {
      throw new Error('CricHeroes URL must start with https:// or http://');
    }

    if (merged.id) {
      const { error } = await supabase.from('profiles').update(payload).eq('id', merged.id);
      if (error) throw error;
    } else {
      const { data, error } = await supabase
        .from('profiles')
        .insert(payload)
        .select('id')
        .single();
      if (error) throw error;
      setForm((prev) => ({ ...prev, id: data.id }));
    }

    await refreshPortfolio();
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await persistProfile();
      showToast('Profile saved successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const { publicUrl } = await uploadFile(
        BUCKETS.PROFILE_IMAGES,
        file,
        form.profile_image_path
      );
      setForm((prev) => ({ ...prev, profile_image_path: publicUrl }));
      await persistProfile({ profile_image_path: publicUrl });
      showToast('Profile photo updated!', 'success');
    } catch (err) {
      showToast(err.message || 'Photo upload failed.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!form.profile_image_path) return;
    setUploadingPhoto(true);
    try {
      await deleteFile(BUCKETS.PROFILE_IMAGES, form.profile_image_path);
      setForm((prev) => ({ ...prev, profile_image_path: '' }));
      await persistProfile({ profile_image_path: '' });
      showToast('Profile photo removed.', 'info');
    } catch (err) {
      showToast(err.message || 'Could not remove photo.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingResume(true);
    try {
      const { publicUrl } = await uploadFile(BUCKETS.RESUMES, file, form.resume_path);
      setForm((prev) => ({ ...prev, resume_path: publicUrl }));
      await persistProfile({ resume_path: publicUrl });
      showToast('Resume PDF updated!', 'success');
    } catch (err) {
      showToast(err.message || 'Resume upload failed.', 'error');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleRemoveResume = async () => {
    if (!form.resume_path) return;
    setUploadingResume(true);
    try {
      await deleteFile(BUCKETS.RESUMES, form.resume_path);
      setForm((prev) => ({ ...prev, resume_path: '' }));
      await persistProfile({ resume_path: '' });
      showToast('Resume removed.', 'info');
    } catch (err) {
      showToast(err.message || 'Could not remove resume.', 'error');
    } finally {
      setUploadingResume(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]';

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <Loader2 size={18} className="animate-spin text-[var(--accent)]" />
        Loading profile...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Profile & Resume</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your public bio, hero badge, social/app links, CricHeroes card, photo, and resume PDF.
        </p>
      </div>

      {/* Media Uploads */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="soft-card p-6">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Image size={17} className="text-[var(--accent)]" />
            Profile Photograph
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">JPG, PNG, or WebP (max 2 MB)</p>

          <div className="mt-4 flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-muted)]">
              {form.profile_image_path ? (
                <img
                  src={form.profile_image_path}
                  alt="Profile preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[var(--text-secondary)]">
                  No Photo
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0a192f] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]">
                {uploadingPhoto ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Upload size={14} />
                )}
                {form.profile_image_path ? 'Replace' : 'Upload'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
              </label>

              {form.profile_image_path && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  disabled={uploadingPhoto}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-500/30 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="soft-card p-6">
          <div className="flex items-center gap-2 text-sm font-bold">
            <FileText size={17} className="text-[var(--accent)]" />
            Resume (PDF)
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            PDF only (max 5 MB). Publicly downloadable by recruiters.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0a192f] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]">
              {uploadingResume ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Upload size={14} />
              )}
              {form.resume_path ? 'Replace Resume' : 'Upload Resume'}
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                disabled={uploadingResume}
                className="hidden"
              />
            </label>

            {form.resume_path && (
              <>
                <a
                  href={form.resume_path}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)]"
                >
                  <ExternalLink size={14} />
                  View PDF
                </a>
                <button
                  type="button"
                  onClick={handleRemoveResume}
                  disabled={uploadingResume}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-500/30 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Text & Social Form */}
      <form onSubmit={handleSave} className="soft-card space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="text-sm font-medium">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="location" className="text-sm font-medium">
              Location
            </label>
            <input
              id="location"
              name="location"
              placeholder="Gwalior, India"
              value={form.location}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="hero_badge" className="text-sm font-medium">
            Hero Badge Text (top pill on Home page)
          </label>
          <input
            id="hero_badge"
            name="hero_badge"
            placeholder="B.Tech Artificial Intelligence · MITS Gwalior"
            value={form.hero_badge}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="designation" className="text-sm font-medium">
            Full Designation
          </label>
          <input
            id="designation"
            name="designation"
            value={form.designation}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="shortRolesText" className="text-sm font-medium">
            Animated Hero Roles (one per line)
          </label>
          <textarea
            id="shortRolesText"
            name="shortRolesText"
            rows={3}
            value={form.shortRolesText}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="intro" className="text-sm font-medium">
            Short Introduction (Home Hero & About)
          </label>
          <textarea
            id="intro"
            name="intro"
            rows={3}
            value={form.intro}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="biography" className="text-sm font-medium">
            Biography (About Page)
          </label>
          <textarea
            id="biography"
            name="biography"
            rows={4}
            value={form.biography}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="text-sm font-medium">
              Public Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="your@email.com"
              value={form.email}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="github_url" className="text-sm font-medium">
              GitHub URL
            </label>
            <input
              id="github_url"
              name="github_url"
              type="url"
              placeholder="https://github.com/AnuragSharma49"
              value={form.github_url}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="linkedin_url" className="text-sm font-medium">
              LinkedIn URL
            </label>
            <input
              id="linkedin_url"
              name="linkedin_url"
              type="url"
              placeholder="https://linkedin.com/in/..."
              value={form.linkedin_url}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="instagram_url" className="text-sm font-medium">
              Instagram URL
            </label>
            <input
              id="instagram_url"
              name="instagram_url"
              type="url"
              placeholder="https://instagram.com/..."
              value={form.instagram_url}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="x_url" className="text-sm font-medium">
              X (Twitter) URL
            </label>
            <input
              id="x_url"
              name="x_url"
              type="url"
              placeholder="https://x.com/..."
              value={form.x_url}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>

        {/* CricHeroes — Home page "Beyond Code" card ONLY */}
        <div className="border-t border-[var(--border-color)] pt-5">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Trophy size={17} className="text-[var(--accent)]" />
            CricHeroes Profile URL (Home Page &ldquo;Beyond Code&rdquo; Card Only)
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Shown exclusively in the &ldquo;Beyond Code — Cricket&rdquo; section on Home (never in
            Contact or Footer). Leave blank to hide that card.
          </p>
          <input
            id="cricheroes_url"
            name="cricheroes_url"
            type="url"
            placeholder="https://cricheroes.in/player-profile/..."
            value={form.cricheroes_url}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        {/* Dynamic Unlimited Extra Social / App Links */}
        <div className="border-t border-[var(--border-color)] pt-5">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Link2 size={17} className="text-[var(--accent)]" />
            Extra Social Media / App Links (Unlimited)
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Add YouTube, LeetCode, Kaggle, Telegram, Discord, Play Store apps, or any website — they
            automatically appear with icons on Home, Footer, and Contact after you click Save Profile.
          </p>

          {form.social_links.length > 0 && (
            <div className="mt-4 space-y-2">
              {form.social_links.map((item, idx) => (
                <div
                  key={`${item.platform}-${item.url}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-muted)] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--bg-surface)] text-[var(--accent)]">
                      <DynamicSocialIcon platform={item.platform} size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {item.label}
                      </p>
                      <p className="truncate text-xs text-[var(--text-secondary)]">{item.url}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveSocialLink(idx)}
                    aria-label={`Remove ${item.label}`}
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-red-500/30 text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-3">
              <label className="text-xs font-medium">Platform</label>
              <select
                value={newLink.platform}
                onChange={(e) => handlePlatformChange(e.target.value)}
                className={inputClass}
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="text-xs font-medium">Label</label>
              <input
                placeholder="e.g., LeetCode"
                value={newLink.label}
                onChange={(e) => setNewLink((prev) => ({ ...prev, label: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-4">
              <label className="text-xs font-medium">URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={newLink.url}
                onChange={(e) => setNewLink((prev) => ({ ...prev, url: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={handleAddSocialLink}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--accent)] bg-[var(--accent-light)] px-3 py-2.5 text-sm font-semibold text-[var(--accent-deep)] transition hover:bg-[var(--accent)] hover:text-white dark:text-[var(--text-primary)]"
              >
                <Plus size={15} />
                Add
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0a192f] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-60 dark:bg-[#60a5fa] dark:text-[#071120]"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}