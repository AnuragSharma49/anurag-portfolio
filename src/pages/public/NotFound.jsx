import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-bold tracking-widest text-[var(--accent)]">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-[var(--text-secondary)]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0a192f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]"
      >
        <ArrowLeft size={16} />
        Back to Home
      </Link>
    </section>
  );
}