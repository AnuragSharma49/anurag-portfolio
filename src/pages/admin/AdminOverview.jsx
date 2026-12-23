import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  FolderGit2,
  Inbox,
  Loader2,
  Mail,
  Wrench,
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export default function AdminOverview() {
  const [counts, setCounts] = useState({
    projects: 0,
    certificates: 0,
    skills: 0,
    messages: 0,
    unreadMessages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadStats() {
      setLoading(true);
      setError('');
      try {
        const [projRes, certRes, skillRes, msgRes, unreadRes] = await Promise.all([
          supabase.from('projects').select('*', { count: 'exact', head: true }),
          supabase.from('certificates').select('*', { count: 'exact', head: true }),
          supabase.from('skills').select('*', { count: 'exact', head: true }),
          supabase.from('messages').select('*', { count: 'exact', head: true }),
          supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('is_read', false),
        ]);

        const firstErr =
          projRes.error || certRes.error || skillRes.error || msgRes.error || unreadRes.error;
        if (firstErr) throw firstErr;

        if (!active) return;
        setCounts({
          projects: projRes.count ?? 0,
          certificates: certRes.count ?? 0,
          skills: skillRes.count ?? 0,
          messages: msgRes.count ?? 0,
          unreadMessages: unreadRes.count ?? 0,
        });
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load dashboard counts.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: 'Total Projects', value: counts.projects, icon: FolderGit2, to: '/admin/projects' },
    { label: 'Total Certificates', value: counts.certificates, icon: Award, to: '/admin/certificates' },
    { label: 'Total Skills', value: counts.skills, icon: Wrench, to: '/admin/skills' },
    { label: 'Total Messages', value: counts.messages, icon: Mail, to: '/admin/messages' },
    { label: 'Unread Messages', value: counts.unreadMessages, icon: Inbox, to: '/admin/messages' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Dashboard Overview</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Live counts directly from your Supabase PostgreSQL database.
      </p>

      {error && (
        <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-10 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Loader2 size={18} className="animate-spin text-[var(--accent)]" />
          Loading counts...
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
              >
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-[var(--text-primary)]">
                    {card.value}
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-light)] text-[var(--accent)]">
                  <Icon size={21} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}