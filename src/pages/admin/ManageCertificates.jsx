import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { BUCKETS, deleteFile, uploadFile } from '../../lib/storageService';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_CERT = {
  title: '',
  organization: '',
  issue_date: '',
  file_path: '',
  file_type: 'pdf',
  is_published: true,
};

export default function ManageCertificates() {
  const { refreshPortfolio } = usePortfolio();
  const { showToast } = useToast();

  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_CERT);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCerts = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .order('issue_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (error) {
      showToast(error.message || 'Failed to load certificates.', 'error');
    } else {
      setCerts(data ?? []);
    }
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    let active = true;
    supabase
      .from('certificates')
      .select('*')
      .order('issue_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          showToast(error.message || 'Failed to load certificates.', 'error');
        } else {
          setCerts(data ?? []);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const { publicUrl } = await uploadFile(BUCKETS.CERTIFICATES, file, form.file_path);
      const fileType = file.type === 'application/pdf' ? 'pdf' : 'image';
      setForm((prev) => ({ ...prev, file_path: publicUrl, file_type: fileType }));
      showToast('File uploaded — click Save Certificate!', 'success');
    } catch (err) {
      showToast(err.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.organization.trim()) {
      showToast('Title and organization are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from('certificates').insert({
        title: form.title.trim(),
        organization: form.organization.trim(),
        issue_date: form.issue_date || null,
        file_path: form.file_path,
        file_type: form.file_type,
        is_published: form.is_published,
      });
      if (error) throw error;

      showToast('Certificate added.', 'success');
      setForm(EMPTY_CERT);
      setFormOpen(false);
      await loadCerts();
      await refreshPortfolio();
    } catch (err) {
      showToast(err.message || 'Could not save certificate.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (cert) => {
    const { error } = await supabase
      .from('certificates')
      .update({ is_published: !cert.is_published })
      .eq('id', cert.id);

    if (error) {
      showToast(error.message || 'Update failed.', 'error');
      return;
    }
    showToast(cert.is_published ? 'Certificate hidden.' : 'Certificate published.', 'info');
    await loadCerts();
    await refreshPortfolio();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from('certificates').delete().eq('id', deleteTarget.id);
      if (error) throw error;

      if (deleteTarget.file_path) {
        await deleteFile(BUCKETS.CERTIFICATES, deleteTarget.file_path);
      }

      showToast('Certificate deleted.', 'info');
      setDeleteTarget(null);
      await loadCerts();
      await refreshPortfolio();
    } catch (err) {
      showToast(err.message || 'Delete failed.', 'error');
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
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Certificates</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Upload public-ready PDFs or images (never upload private IDs).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_CERT);
            setFormOpen(true);
          }}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-[#0a192f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]"
        >
          <Plus size={16} />
          Add Certificate
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="mt-6 space-y-4 rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">New Certificate</h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer text-[var(--text-secondary)]"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Certificate Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Issuing Organization *</label>
              <input
                required
                value={form.organization}
                onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Issue Date</label>
              <input
                type="date"
                value={form.issue_date}
                onChange={(e) => setForm((p) => ({ ...p, issue_date: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div className="flex items-end gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3.5 py-2 text-xs font-semibold transition hover:border-[var(--accent)]">
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                {form.file_path ? 'Replace File' : 'Upload PDF / Image'}
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              {form.file_path && (
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Uploaded ({form.file_type.toUpperCase()})
                </span>
              )}
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
            />
            Published (visible on public site)
          </label>

          <div className="flex gap-2.5 pt-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0a192f] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-60 dark:bg-[#60a5fa] dark:text-[#071120]"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              Save Certificate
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
          Loading certificates...
        </div>
      ) : certs.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-12 text-center">
          <Award size={28} className="mx-auto text-[var(--accent)]" />
          <p className="mt-2 text-sm text-[var(--text-secondary)]">No certificates added yet.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {certs.map((cert) => (
            <div
              key={cert.id}
              className="flex flex-col gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
                  <FileText size={20} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold">{cert.title}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        cert.is_published
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-slate-500/10 text-slate-500'
                      }`}
                    >
                      {cert.is_published ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {cert.organization}
                    {cert.issue_date ? ` · ${cert.issue_date}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {cert.file_path && (
                  <a
                    href={cert.file_path}
                    target="_blank"
                    rel="noreferrer"
                    title="Open file"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] hover:border-[var(--accent)]"
                  >
                    <ExternalLink size={15} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => togglePublish(cert)}
                  title={cert.is_published ? 'Hide' : 'Publish'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-color)] hover:border-[var(--accent)]"
                >
                  {cert.is_published ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cert)}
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
        title="Delete Certificate?"
        message={`"${deleteTarget?.title}" and its file will be permanently removed.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}