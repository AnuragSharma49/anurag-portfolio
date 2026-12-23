import { useCallback, useEffect, useState } from 'react';
import { GraduationCap, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_EDU = {
  id: null,
  institution: '',
  degree: '',
  branch: '',
  start_year: '',
  end_year: '',
  description: '',
};

export default function ManageEducation() {
  const { refreshPortfolio } = usePortfolio();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_EDU);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEducation = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('start_year', { ascending: false, nullsFirst: false });

    if (error) {
      showToast(error.message || 'Failed to load education.', 'error');
    } else {
      setItems(data ?? []);
    }
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    let active = true;
    supabase
      .from('education')
      .select('*')
      .order('start_year', { ascending: false, nullsFirst: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          showToast(error.message || 'Failed to load education.', 'error');
        } else {
          setItems(data ?? []);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    const startYear = form.start_year ? Number(form.start_year) : null;
    const endYear = form.end_year ? Number(form.end_year) : null;

    if (startYear && endYear && endYear < startYear) {
      showToast('End year cannot be earlier than start year.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      institution: form.institution.trim(),
      degree: form.degree.trim(),
      branch: form.branch.trim(),
      start_year: startYear,
      end_year: endYear,
      description: form.description.trim(),
    };

    try {
      const { error } = form.id
        ? await supabase.from('education').update(payload).eq('id', form.id)
        : await supabase.from('education').insert(payload);

      if (error) throw error;

      showToast(form.id ? 'Education updated.' : 'Education added.', 'success');
      setForm(EMPTY_EDU);
      setFormOpen(false);
      await loadEducation();
      await refreshPortfolio();
    } catch (err) {
      showToast(err.message || 'Could not save education.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from('education').delete().eq('id', deleteTarget.id);
      if (error) throw error;

      showToast('Education deleted.', 'info');
      setDeleteTarget(null);
      await loadEducation();
      await refreshPortfolio();
    } catch (err) {
      showToast(err.message || 'Could not delete record.', 'error');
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
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Education</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage degrees, institutions, and academic duration.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_EDU);
            setFormOpen(true);
          }}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-[#0a192f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]"
        >
          <Plus size={16} />
          Add Education
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="mt-6 space-y-4 rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">
              {form.id ? 'Edit Education' : 'Add Education'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer text-[var(--text-secondary)]"
            >
              <X size={18} />
            </button>
          </div>

          <div>
            <label className="text-sm font-medium">Institution *</label>
            <input
              required
              value={form.institution}
              onChange={(e) => setForm((p) => ({ ...p, institution: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Degree *</label>
              <input
                required
                placeholder="B.Tech"
                value={form.degree}
                onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Branch</label>
              <input
                placeholder="Artificial Intelligence"
                value={form.branch}
                onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Start Year</label>
              <input
                type="number"
                min="1990"
                max="2100"
                placeholder="2023"
                value={form.start_year}
                onChange={(e) => setForm((p) => ({ ...p, start_year: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-medium">End Year</label>
              <input
                type="number"
                min="1990"
                max="2100"
                placeholder="2027"
                value={form.end_year}
                onChange={(e) => setForm((p) => ({ ...p, end_year: e.target.value }))}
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

          <div className="flex gap-2.5 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0a192f] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-60 dark:bg-[#60a5fa] dark:text-[#071120]"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              Save Education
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
          Loading education...
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((edu) => (
            <div
              key={edu.id}
              className="flex flex-col gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold">
                    {edu.degree} {edu.branch ? `in ${edu.branch}` : ''}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">{edu.institution}</p>
                  {(edu.start_year || edu.end_year) && (
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {edu.start_year || '—'} – {edu.end_year || 'Present'}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      id: edu.id,
                      institution: edu.institution || '',
                      degree: edu.degree || '',
                      branch: edu.branch || '',
                      start_year: edu.start_year ?? '',
                      end_year: edu.end_year ?? '',
                      description: edu.description || '',
                    });
                    setFormOpen(true);
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-color)] hover:border-[var(--accent)]"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(edu)}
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
        title="Delete Education Record?"
        message={`Remove "${deleteTarget?.degree}" at "${deleteTarget?.institution}"?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}