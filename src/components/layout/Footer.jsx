import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import {
  DynamicSocialIcon,
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  XIcon,
  sanitizeSocialUrl,
} from '../common/SocialIcons';
import { usePortfolio } from '../../context/PortfolioContext';

export default function Footer() {
  const { profile } = usePortfolio();
  const year = new Date().getFullYear();
  const extraLinks = Array.isArray(profile.social_links)
    ? profile.social_links.filter((l) => l?.label && sanitizeSocialUrl(l?.url))
    : [];

  return (
    <footer className="border-t border-white/10 bg-[#06112b] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-base font-bold text-white">{profile.name}</p>
          <p className="mt-1 max-w-md text-sm text-white/75">{profile.designation}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white/85 transition hover:border-[#60a5fa] hover:bg-white/15 hover:text-white"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white/85 transition hover:border-[#60a5fa] hover:bg-white/15 hover:text-white"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white/85 transition hover:border-[#60a5fa] hover:bg-white/15 hover:text-white"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white/85 transition hover:border-[#60a5fa] hover:bg-white/15 hover:text-white"
            >
              <XIcon size={15} />
            </a>
          )}
          {extraLinks.map((item, idx) => (
            <a
              key={`${item.platform}-${item.label}-${idx}`}
              href={sanitizeSocialUrl(item.url)}
              target="_blank"
              rel="noreferrer"
              aria-label={item.label}
              title={item.label}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white/85 transition hover:border-[#60a5fa] hover:bg-white/15 hover:text-white"
            >
              <DynamicSocialIcon platform={item.platform} size={17} />
            </a>
          ))}
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              aria-label="Send email"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white/85 transition hover:border-[#60a5fa] hover:bg-white/15 hover:text-white"
            >
              <Mail size={18} />
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/65 sm:flex-row sm:px-6">
          <p>© {year} {profile.name}. All rights reserved.</p>
          <Link to="/admin" className="transition hover:text-[#93c5fd]">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}