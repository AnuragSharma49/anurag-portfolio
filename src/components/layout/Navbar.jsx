import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FileText, Menu, X } from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import { NAV_LINKS } from '../../lib/defaultData';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap text-sm font-medium transition-colors ${
      isActive
        ? 'text-[var(--accent)]'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Logo + Name */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-[var(--text-primary)]"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-color)] bg-white p-0.5">
            <img
              src="/logo.jpeg"
              alt="Anurag Sharma logo"
              className="h-full w-full object-contain"
            />
          </span>
          <span>Anurag Sharma</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-4 lg:gap-6 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          <ThemeToggle />
          <Link
            to="/resume"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0a192f] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120] dark:hover:bg-[#93c5fd]"
          >
            <FileText size={16} />
            Resume
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/resume"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#0a192f] px-4 py-2 text-sm font-medium text-white dark:bg-[#60a5fa] dark:text-[#071120]"
            >
              <FileText size={16} />
              Resume
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}