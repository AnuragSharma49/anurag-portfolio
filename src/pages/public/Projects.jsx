import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, FolderGit2, Star } from 'lucide-react';
import { GithubIcon } from '../../components/common/SocialIcons';
import SectionHeading from '../../components/common/SectionHeading';
import { usePortfolio } from '../../context/PortfolioContext';

export default function Projects() {
  const { projects, loading } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.is_published),
    [projects]
  );

  const categories = useMemo(() => {
    const unique = [...new Set(publishedProjects.map((p) => p.category).filter(Boolean))];
    return ['All', ...unique];
  }, [publishedProjects]);

  const filtered =
    selectedCategory === 'All'
      ? publishedProjects
      : publishedProjects.filter((p) => p.category === selectedCategory);

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Work"
        title="Projects"
        description="Dynamic projects loaded from PostgreSQL. Technologies, screenshots, GitHub repositories, and live links are managed via the Admin Dashboard."
      />

      {/* Category Filter Buttons */}
      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-sm font-medium transition ${
                active
                  ? 'border-[#0a192f] bg-[#0a192f] text-white dark:border-[#60a5fa] dark:bg-[#60a5fa] dark:text-[#071120]'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Project Grid */}
      {loading && projects.length === 0 ? (
        <p className="mt-10 text-sm text-[var(--text-secondary)]">Loading projects...</p>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-12 text-center">
          <p className="text-sm text-[var(--text-secondary)]">No projects found in this category.</p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] transition hover:-translate-y-1 hover:border-[var(--accent)]"
            >
              {/* Thumbnail */}
              <div className="relative flex aspect-[16/9] items-center justify-center border-b border-[var(--border-color)] bg-[var(--bg-muted)]">
                {project.image_path ? (
                  <img
                    src={project.image_path}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center text-[var(--accent)]/70">
                    <FolderGit2 size={32} />
                    <span className="mt-2 text-xs text-[var(--text-secondary)]">
                      Screenshot placeholder
                    </span>
                  </div>
                )}

                {project.featured && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#0a192f]/90 px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-[#60a5fa] dark:text-[#071120]">
                    <Star size={11} />
                    Featured
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col p-6">
                {project.category && (
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent)]">
                    {project.category}
                  </p>
                )}
                <h3 className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">
                  {project.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.description}
                </p>

                {project.technologies?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-[var(--bg-muted)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {/* Links */}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-color)] pt-4">
                  {project.github_url ? (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <GithubIcon size={14} />
                      Code
                    </a>
                  ) : (
                    <span className="text-xs text-[var(--text-secondary)]">
                      Links can be added via Admin Dashboard
                    </span>
                  )}

                  {project.demo_url && (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0a192f] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#60a5fa] dark:text-[#071120]"
                    >
                      <ExternalLink size={14} />
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}