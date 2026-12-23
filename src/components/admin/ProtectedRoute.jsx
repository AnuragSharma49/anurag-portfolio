import { Navigate, Outlet } from 'react-router-dom';
import { Loader2, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute() {
  const { user, isAdmin, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] text-[var(--text-secondary)]">
        <Loader2 size={24} className="animate-spin text-[var(--accent)]" />
        <span className="ml-2.5 text-sm">Verifying session...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-page)] px-4 text-center text-[var(--text-primary)]">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
          <ShieldAlert size={24} />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Access Denied</h1>
        <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
          This account ({user.email}) is not authorized to access the Admin Dashboard.
        </p>
        <button
          type="button"
          onClick={signOut}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0a192f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    );
  }

  return <Outlet />;
}