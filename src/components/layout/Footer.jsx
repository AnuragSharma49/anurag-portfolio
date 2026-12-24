import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import {
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  XIcon,
} from '../common/SocialIcons';
import { usePortfolio } from '../../context/PortfolioContext';

export default function Footer() {
  const { profile } = usePortfolio();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-base font-bold text-[var(--text-primary)]">{profile.name}</p>
          <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            {profile.designation}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <GithubIcon size={18} />
            </a>
          )}
          {profile.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <LinkedinIcon size={18} />
            </a>
          )}
          {profile.instagram_url && (
            <a
              href={profile.instagram_url}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <InstagramIcon size={18} />
            </a>
          )}
          {profile.x_url && (
            <a
              href={profile.x_url}
              target="_blank"
              rel="noreferrer"
              aria-label="X profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <XIcon size={15} />
            </a>
          )}
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              aria-label="Send email"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Mail size={18} />
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-[var(--border-color)]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[var(--text-secondary)] sm:flex-row sm:px-6">
          <p>© {year} {profile.name}. All rights reserved.</p>
          <Link to="/admin" className="transition hover:text-[var(--accent)]">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}