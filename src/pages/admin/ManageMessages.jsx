import { useEffect, useState } from 'react';
import { CheckCheck, Inbox, Loader2, Mail, MailOpen, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function ManageMessages() {
  const { showToast } = useToast();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          showToast(error.message || 'Failed to load messages.', 'error');
        } else {
          setMessages(data ?? []);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const toggleRead = async (msg) => {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: !msg.is_read })
      .eq('id', msg.id);

    if (error) {
      showToast(error.message || 'Update failed.', 'error');
      return;
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, is_read: !m.is_read } : m))
    );
    showToast(msg.is_read ? 'Marked as unread.' : 'Marked as read.', 'info');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from('messages').delete().eq('id', deleteTarget.id);
      if (error) throw error;

      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      showToast('Message deleted.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const unreadCount = messages.filter((m) => !m.is_read).length;
  const visible = filter === 'unread' ? messages.filter((m) => !m.is_read) : messages;

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Messages</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Private visitor messages ({unreadCount} unread).
          </p>
        </div>

        <div className="flex gap-2">
          {['all', 'unread'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilter(mode)}
              className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === mode
                  ? 'border-[#0a192f] bg-[#0a192f] text-white dark:border-[#60a5fa] dark:bg-[#60a5fa] dark:text-[#071120]'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {mode === 'unread' ? `Unread (${unreadCount})` : `All (${messages.length})`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-8 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Loader2 size={18} className="animate-spin text-[var(--accent)]" />
          Loading messages...
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-12 text-center">
          <Inbox size={28} className="mx-auto text-[var(--accent)]" />
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {filter === 'unread' ? 'No unread messages.' : 'No visitor messages yet.'}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {visible.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-xl border p-5 transition ${
                msg.is_read
                  ? 'border-[var(--border-color)] bg-[var(--bg-surface)]'
                  : 'border-[var(--accent)]/50 bg-[var(--accent-light)]/25'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!msg.is_read ? (
                      <Mail size={16} className="text-[var(--accent)]" />
                    ) : (
                      <MailOpen size={16} className="text-[var(--text-secondary)]" />
                    )}
                    <h2 className="text-base font-bold">{msg.subject}</h2>
                    {!msg.is_read && (
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold uppercase text-white dark:text-[#071120]">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    From <span className="font-semibold text-[var(--text-primary)]">{msg.visitor_name}</span>{' '}
                    ({msg.visitor_email}) · {new Date(msg.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(msg)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-color)] px-2.5 py-1.5 text-xs font-medium hover:border-[var(--accent)]"
                  >
                    <CheckCheck size={14} />
                    {msg.is_read ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    aria-label="Delete message"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-500/30 text-red-600 hover:bg-red-500/10 dark:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)]">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message?"
        message={`Permanently delete the message from "${deleteTarget?.visitor_name}"?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}