import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Download, FolderGit2, MapPin } from 'lucide-react';
import {
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  XIcon,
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

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[540px] opacity-50 [background-image:radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent)] dark:opacity-25 dark:[background-image:radial-gradient(#334155_1px,transparent_1px)]"
      />

      {error && (
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
            {error}
          </p>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-12 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="md:col-span-7"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <MapPin size={14} className="text-[var(--accent)]" />
            <span>B.Tech Artificial Intelligence · MITS Gwalior</span>
          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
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
                className="text-lg font-semibold text-[var(--accent)] sm:text-xl"
              >
                {safeRole}
              </motion.p>
            </AnimatePresence>
          </div>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
            {profile.intro}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0a192f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120] dark:hover:bg-[#93c5fd]"
            >
              View Projects
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/resume"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <XIcon size={15} />
                X
              </a>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="flex justify-center md:col-span-5 md:justify-end"
        >
          <div className="relative w-64 sm:w-72 lg:w-80">
            <div
              aria-hidden="true"
              className="absolute -right-3 -bottom-3 h-full w-full rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-light)]/40"
            />
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm">
              {profile.profile_image_path ? (
                <img
                  src={profile.profile_image_path}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#0a192f] text-2xl font-extrabold text-white dark:bg-[#60a5fa] dark:text-[#071120]">
                    AS
                  </div>
                  <p className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
                    {profile.name}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Profile photo placeholder — upload via Admin Dashboard
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* TECHNICAL INTERESTS */}
      <section className="mx-auto max-w-6xl border-t border-[var(--border-color)] px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Focus Areas"
          title="Technical Interests"
          description="Core domains I am actively studying and building projects in."
        />
        <div className="mt-8 flex flex-wrap gap-2.5">
          {TECHNICAL_INTERESTS.map((interest) => (
            <span
              key={interest}
              className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              {interest}
            </span>
          ))}
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="mx-auto max-w-6xl border-t border-[var(--border-color)] px-4 py-16 sm:px-6">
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

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 transition hover:-translate-y-1 hover:border-[var(--accent)]"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
                  <FolderGit2 size={20} />
                </div>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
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
                className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                View Details
                <ArrowRight size={14} />
              </Link>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}