import { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { SKILL_CATEGORIES } from '../../lib/defaultData';
import { SKILL_LEVEL_OPTIONS } from '../../lib/skillIcons';
import SkillIconBadge from '../../components/portfolio/SkillIconBadge';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_SKILL = {
  id: null,
  name: '',
  category: 'Programming',
  level: '',
  icon_url: '',
  display_order: 0,
};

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
      level: form.level.trim(),
      icon_url: form.icon_url.trim(),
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
        Add, edit, or remove skills. Popular technologies get full-color logos automatically!
      </p>

      <form
        onSubmit={handleSave}
        className="mt-6 space-y-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"
      >
        <div className="flex flex-wrap items-center gap-4">
          <SkillIconBadge name={form.name || 'Code'} iconUrl={form.icon_url} size="lg" />
          <div className="text-xs text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">Live Icon Preview</p>
            <p>Type a name like Python, React, PyTorch, Docker — or paste a custom icon URL below.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-3">
            <label className="text-xs font-medium">Skill Name *</label>
            <input
              required
              placeholder="e.g., PyTorch"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-3">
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
            <label className="text-xs font-medium">Level (optional)</label>
            <select
              value={form.level}
              onChange={(e) => setForm((p) => ({ ...p, level: e.target.value }))}
              className={inputClass}
            >
              {SKILL_LEVEL_OPTIONS.map((opt) => (
                <option key={opt || 'none'} value={opt}>
                  {opt || 'None'}
                </option>
              ))}
            </select>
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
        </div>

        <div>
          <label className="text-xs font-medium">Custom Icon URL (optional override)</label>
          <input
            type="url"
            placeholder="Leave blank for automatic logo, or paste https://...svg/png"
            value={form.icon_url}
            onChange={(e) => setForm((p) => ({ ...p, icon_url: e.target.value }))}
            className={inputClass}
          />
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
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((skill) => (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-muted)] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <SkillIconBadge name={skill.name} iconUrl={skill.icon_url} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{skill.name}</p>
                        {skill.level && (
                          <p className="truncate text-xs text-[var(--text-secondary)]">
                            {skill.level}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            id: skill.id,
                            name: skill.name,
                            category: skill.category,
                            level: skill.level || '',
                            icon_url: skill.icon_url || '',
                            display_order: skill.display_order ?? 0,
                          })
                        }
                        aria-label={`Edit ${skill.name}`}
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--text-secondary)] hover:text-[var(--accent)]"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(skill)}
                        aria-label={`Delete ${skill.name}`}
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-red-500 hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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