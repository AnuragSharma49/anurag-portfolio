import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Download, ExternalLink, FolderGit2, MapPin, Trophy } from 'lucide-react';
import {
  DynamicSocialIcon,
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  XIcon,
  sanitizeSocialUrl,
} from '../../components/common/SocialIcons';
import SectionHeading from '../../components/common/SectionHeading';
import { usePortfolio } from '../../context/PortfolioContext';
import { TECHNICAL_INTERESTS } from '../../lib/defaultData';

export default function Home() {
  const { profile, projects, error } = usePortfolio();
  const [roleIndex, setRoleIndex] = useState(0);
  const roles = profile.shortRoles?.length ? profile.shortRoles : [profile.designation];

  useEffect(() => {
    if (roles.length <= 1) return undefined;
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [roles.length]);

  const safeRole = roles[roleIndex % roles.length];
  const featuredProjects = projects.filter((p) => p.featured && p.is_published);
  const heroBadge = profile.hero_badge?.trim();
  const cricheroesUrl = sanitizeSocialUrl(profile.cricheroes_url);
  const extraLinks = Array.isArray(profile.social_links)
    ? profile.social_links.filter((l) => l?.label && sanitizeSocialUrl(l?.url))
    : [];

  return (
    <div>
      {/* DEEP NAVY -> ROYAL BLUE HERO BANNER */}
      <section className="hero-banner relative overflow-hidden text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 [background-image:radial-gradient(#ffffff_1px,transparent_1px)] [background-size:26px_26px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-12 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="md:col-span-7"
          >
            {heroBadge && (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/95 backdrop-blur-sm">
                <MapPin size={14} className="text-[#fdcd01]" />
                <span>{heroBadge}</span>
              </div>
            )}

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {profile.name}
            </h1>

            <div className="mt-3 flex h-8 items-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={safeRole}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="text-lg font-bold text-[#fdcd01] sm:text-xl"
                >
                  {safeRole}
                </motion.p>
              </AnimatePresence>
            </div>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85">
              {profile.intro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-[#071434] shadow-sm transition hover:bg-[#dbeafe]"
              >
                View Projects
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/resume"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Download size={16} />
                Download Resume
              </Link>

              {profile.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub profile"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <GithubIcon size={17} />
                  GitHub
                </a>
              )}

              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn profile"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <LinkedinIcon size={17} />
                  LinkedIn
                </a>
              )}

              {profile.instagram_url && (
                <a
                  href={profile.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram profile"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <InstagramIcon size={17} />
                  Instagram
                </a>
              )}

              {profile.x_url && (
                <a
                  href={profile.x_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X profile"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <XIcon size={15} />
                  X
                </a>
              )}

              {extraLinks.map((item, idx) => (
                <a
                  key={`${item.platform}-${item.label}-${idx}`}
                  href={sanitizeSocialUrl(item.url)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <DynamicSocialIcon platform={item.platform} size={17} />
                  {item.label}
                </a>
              ))}
            </div>
          </motion.div>

          {/* Right: Profile Photo Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="flex justify-center md:col-span-5 md:justify-end"
          >
            <div className="relative w-64 sm:w-72 lg:w-80">
              <div
                aria-hidden="true"
                className="absolute -right-3 -bottom-3 h-full w-full rounded-2xl border-2 border-[#fdcd01]/50 bg-white/10"
              />
              <div className="relative aspect-square overflow-hidden rounded-2xl border-2 border-white/30 bg-[#0b1f4d] shadow-2xl">
                {profile.profile_image_path ? (
                  <img
                    src={profile.profile_image_path}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-2xl font-extrabold text-[#071434]">
                      AS
                    </div>
                    <p className="mt-4 text-sm font-semibold text-white">{profile.name}</p>
                    <p className="mt-1 text-xs text-white/75">
                      Profile photo placeholder — upload via Admin Dashboard
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {error && (
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
            {error}
          </p>
        </div>
      )}

      {/* TECHNICAL INTERESTS CARD */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="accent-card p-6 sm:p-8"
        >
          <SectionHeading
            eyebrow="Focus Areas"
            title="Technical Interests"
            description="Core domains I am actively studying and building projects in."
          />
          <div className="mt-7 flex flex-wrap gap-2.5">
            {TECHNICAL_INTERESTS.map((interest, idx) => (
              <motion.span
                key={interest}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-muted)] px-4 py-2 text-sm font-medium text-[var(--accent-deep)] transition hover:border-[var(--accent-bar)]"
              >
                {interest}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* SELECTED PROJECTS (separate cards) */}
      <section className={`mx-auto max-w-6xl px-4 sm:px-6 ${cricheroesUrl ? 'pb-14' : 'pb-16'}`}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Portfolio"
            title="Selected Projects"
            description="Dynamic project highlights loaded from PostgreSQL and managed via the Admin Dashboard."
          />
          <Link
            to="/projects"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            All Projects
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="accent-card flex flex-col justify-between p-6 transition hover:-translate-y-1"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
                  <FolderGit2 size={20} />
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  {project.category}
                </p>
                <h3 className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.description}
                </p>
              </div>
              <Link
                to="/projects"
                className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline"
              >
                View Details
                <ArrowRight size={14} />
              </Link>
            </motion.article>
          ))}
        </div>
      </section>

      {/* BEYOND CODE — CRICHEROES CARD (Home page only, shown when URL is set) */}
      {cricheroesUrl && (
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="accent-card flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-light)] text-[var(--accent)]">
                <Trophy size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                  Beyond Code
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--accent-deep)]">
                  Cricket &amp; Records
                </h2>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                  Away from the keyboard, I enjoy playing cricket. View my live match history and
                  career records on CricHeroes.
                </p>
              </div>
            </div>

            <a
              href={cricheroesUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-[#0a192f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120] dark:hover:bg-[#93c5fd]"
            >
              View CricHeroes Profile
              <ExternalLink size={15} />
            </a>
          </motion.div>
        </section>
      )}
    </div>
  );
}