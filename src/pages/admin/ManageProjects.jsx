import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  FolderGit2,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { BUCKETS, deleteFile, uploadFile } from '../../lib/storageService';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_PROJECT = {
  id: null,
  title: '',
  description: '',
  category: 'AI / Machine Learning',
  technologiesText: '',
  github_url: '',
  demo_url: '',
  image_path: '',
  featured: false,
  is_published: true,
};

export default function ManageProjects() {
  const { refreshPortfolio } = usePortfolio();
  const { showToast } = useToast();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      showToast(error.message || 'Failed to load projects.', 'error');
    } else {
      setProjects(data ?? []);
    }
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    let active = true;
    supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          showToast(error.message || 'Failed to load projects.', 'error');
        } else {
          setProjects(data ?? []);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const openCreate = () => {
    setForm(EMPTY_PROJECT);
    setFormOpen(true);
  };

  const openEdit = (project) => {
    setForm({
      id: project.id,
      title: project.title || '',
      description: project.description || '',
      category: project.category || '',
      technologiesText: Array.isArray(project.technologies) ? project.technologies.join(', ') : '',
      github_url: project.github_url || '',
      demo_url: project.demo_url || '',
      image_path: project.image_path || '',
      featured: Boolean(project.featured),
      is_published: Boolean(project.is_published),
    });
    setFormOpen(true);
  };

  const handleThumbUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const { publicUrl } = await uploadFile(BUCKETS.PROJECT_IMAGES, file, form.image_path);
      setForm((prev) => ({ ...prev, image_path: publicUrl }));
      showToast('Thumbnail uploaded — remember to click Save!', 'success');
    } catch (err) {
      showToast(err.message || 'Thumbnail upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Project title is required.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim() || 'General',
      technologies: form.technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      github_url: form.github_url.trim(),
      demo_url: form.demo_url.trim(),
      image_path: form.image_path,
      featured: form.featured,
      is_published: form.is_published,
    };

    try {
      const { error } = form.id
        ? await supabase.from('projects').update(payload).eq('id', form.id)
        : await supabase.from('projects').insert(payload);

      if (error) throw error;

      showToast(form.id ? 'Project updated.' : 'Project created.', 'success');
      setFormOpen(false);
      await loadProjects();
      await refreshPortfolio();
    } catch (err) {
      showToast(err.message || 'Could not save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (project) => {
    const { error } = await supabase
      .from('projects')
      .update({ is_published: !project.is_published })
      .eq('id', project.id);

    if (error) {
      showToast(error.message || 'Failed to update status.', 'error');
      return;
    }
    showToast(project.is_published ? 'Project hidden.' : 'Project published.', 'info');
    await loadProjects();
    await refreshPortfolio();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from('projects').delete().eq('id', deleteTarget.id);
      if (error) throw error;

      if (deleteTarget.image_path) {
        await deleteFile(BUCKETS.PROJECT_IMAGES, deleteTarget.image_path);
      }

      showToast('Project deleted.', 'info');
      setDeleteTarget(null);
      await loadProjects();
      await refreshPortfolio();
    } catch (err) {
      showToast(err.message || 'Could not delete project.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]';

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Projects</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Add, edit, publish/unpublish, and manage screenshots for your projects.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-[#0a192f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]"
        >
          <Plus size={16} />
          Add Project
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="mt-6 space-y-4 rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">
              {form.id ? 'Edit Project' : 'New Project'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Category</label>
              <input
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Technologies (comma-separated)</label>
            <input
              placeholder="Python, Scikit-learn, React"
              value={form.technologiesText}
              onChange={(e) => setForm((p) => ({ ...p, technologiesText: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">GitHub URL</label>
              <input
                type="url"
                placeholder="https://github.com/..."
                value={form.github_url}
                onChange={(e) => setForm((p) => ({ ...p, github_url: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Live Demo URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={form.demo_url}
                onChange={(e) => setForm((p) => ({ ...p, demo_url: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3.5 py-2 text-xs font-semibold transition hover:border-[var(--accent)]">
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {form.image_path ? 'Replace Thumbnail' : 'Upload Thumbnail'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleThumbUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
            {form.image_path && (
              <img
                src={form.image_path}
                alt="Preview"
                className="h-12 w-20 rounded-md border border-[var(--border-color)] object-cover"
              />
            )}

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
              />
              Featured
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
              />
              Published
            </label>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0a192f] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-60 dark:bg-[#60a5fa] dark:text-[#071120]"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              Save Project
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="mt-8 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Loader2 size={18} className="animate-spin text-[var(--accent)]" />
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <p className="mt-8 text-sm text-[var(--text-secondary)]">No projects yet.</p>
      ) : (
        <div className="mt-6 grid gap-4">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--bg-muted)]">
                  {project.image_path ? (
                    <img
                      src={project.image_path}
                      alt={project.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FolderGit2 size={20} className="text-[var(--accent)]" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold">{project.title}</h3>
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-light)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                        <Star size={10} /> Featured
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        project.is_published
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-slate-500/10 text-slate-500'
                      }`}
                    >
                      {project.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {project.category} · {project.description}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublish(project)}
                  title={project.is_published ? 'Unpublish' : 'Publish'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-color)] hover:border-[var(--accent)]"
                >
                  {project.is_published ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(project)}
                  title="Edit"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-color)] hover:border-[var(--accent)]"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(project)}
                  title="Delete"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-500/30 text-red-600 hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project?"
        message={`"${deleteTarget?.title}" and its uploaded thumbnail will be permanently deleted.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}