import { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { SKILL_CATEGORIES } from '../../lib/defaultData';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_SKILL = { id: null, name: '', category: 'Programming', display_order: 0 };

export default function ManageSkills() {
  const { refreshPortfolio } = usePortfolio();
  const { showToast } = useToast();

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_SKILL);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .order('category', { ascending: true })
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      showToast(error.message || 'Failed to load skills.', 'error');
    } else {
      setSkills(data ?? []);
    }
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    let active = true;
    supabase
      .from('skills')
      .select('*')
      .order('category', { ascending: true })
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          showToast(error.message || 'Failed to load skills.', 'error');
        } else {
          setSkills(data ?? []);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim()) {
      showToast('Skill name and category are required.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      display_order: Number(form.display_order) || 0,
    };

    try {
      const { error } = form.id
        ? await supabase.from('skills').update(payload).eq('id', form.id)
        : await supabase.from('skills').insert(payload);

      if (error) throw error;

      showToast(form.id ? 'Skill updated.' : 'Skill added.', 'success');
      setForm(EMPTY_SKILL);
      await loadSkills();
      await refreshPortfolio();
    } catch (err) {
      showToast(err.message || 'Could not save skill.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from('skills').delete().eq('id', deleteTarget.id);
      if (error) throw error;

      showToast('Skill deleted.', 'info');
      setDeleteTarget(null);
      await loadSkills();
      await refreshPortfolio();
    } catch (err) {
      showToast(err.message || 'Could not delete skill.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const grouped = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]';

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Skills</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Add, edit, or remove skills organized by category.
      </p>

      <form
        onSubmit={handleSave}
        className="mt-6 grid gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <label className="text-xs font-medium">Skill Name *</label>
          <input
            required
            placeholder="e.g., PyTorch"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-4">
          <label className="text-xs font-medium">Category *</label>
          <input
            required
            list="skill-category-options"
            value={form.category}
            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            className={inputClass}
          />
          <datalist id="skill-category-options">
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-medium">Order</label>
          <input
            type="number"
            value={form.display_order}
            onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#0a192f] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-60 dark:bg-[#60a5fa] dark:text-[#071120]"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
            {form.id ? 'Update' : 'Add'}
          </button>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_SKILL)}
              aria-label="Cancel edit"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-color)]"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <div className="mt-8 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Loader2 size={18} className="animate-spin text-[var(--accent)]" />
          Loading skills...
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {Object.entries(grouped).map(([category, items]) => (
            <div
              key={category}
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"
            >
              <h2 className="text-sm font-bold text-[var(--accent)]">{category}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {items.map((skill) => (
                  <div
                    key={skill.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-muted)] px-3 py-1.5 text-sm"
                  >
                    <span className="font-medium">{skill.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          id: skill.id,
                          name: skill.name,
                          category: skill.category,
                          display_order: skill.display_order ?? 0,
                        })
                      }
                      aria-label={`Edit ${skill.name}`}
                      className="cursor-pointer text-[var(--text-secondary)] hover:text-[var(--accent)]"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(skill)}
                      aria-label={`Delete ${skill.name}`}
                      className="cursor-pointer text-red-500 hover:text-red-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Skill?"
        message={`Remove "${deleteTarget?.name}" from your portfolio?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}