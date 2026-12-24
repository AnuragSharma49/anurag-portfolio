import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  User,
  Wrench,
  X,
} from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const ADMIN_LINKS = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Profile & Resume', to: '/admin/profile', icon: User },
  { label: 'Projects', to: '/admin/projects', icon: FolderGit2 },
  { label: 'Certificates', to: '/admin/certificates', icon: Award },
  { label: 'Skills', to: '/admin/skills', icon: Wrench },
  { label: 'Education', to: '/admin/education', icon: GraduationCap },
  { label: 'Messages', to: '/admin/messages', icon: Mail },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      showToast('Signed out.', 'info');
      navigate('/admin/login', { replace: true });
    } catch (err) {
      showToast(err.message || 'Could not sign out.', 'error');
    }
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-[#0a192f] text-white dark:bg-[#60a5fa] dark:text-[#071120]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]'
    }`;

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[var(--border-color)] px-5">
        <Link to="/admin" className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-color)] bg-white p-0.5">
            <img
              src="/logo.jpeg"
              alt="Anurag Sharma logo"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="text-sm">Admin Panel</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="cursor-pointer text-[var(--text-secondary)] lg:hidden"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={navClass}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[var(--border-color)] p-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
        >
          <ExternalLink size={15} />
          View Public Portfolio
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <aside className="hidden w-60 shrink-0 border-r border-[var(--border-color)] bg-[var(--bg-surface)] lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50"
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] border-r border-[var(--border-color)] bg-[var(--bg-surface)]">
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-surface)]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-color)] lg:hidden"
            >
              <Menu size={18} />
            </button>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              Signed in as <span className="font-semibold text-[var(--text-primary)]">{user?.email}</span>
            </p>
          </div>
          <ThemeToggle />
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}