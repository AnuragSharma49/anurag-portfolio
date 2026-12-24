import { motion } from 'framer-motion';
import { Calendar, GraduationCap } from 'lucide-react';
import SectionHeading from '../../components/common/SectionHeading';
import { usePortfolio } from '../../context/PortfolioContext';

export default function Education() {
  const { education, loading } = usePortfolio();

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Academics"
        title="Education"
        description="Academic foundation in Artificial Intelligence and computer science fundamentals."
      />

      {loading && education.length === 0 ? (
        <p className="mt-10 text-sm text-[var(--text-secondary)]">Loading education...</p>
      ) : education.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-12 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            No education records added yet. Add them via the Admin Dashboard.
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-6">
          {education.map((edu, idx) => {
            const branch = edu.branch?.trim();
            const heading = branch ? `${edu.degree} in ${branch}` : edu.degree;
            const duration =
              edu.start_year || edu.end_year
                ? `${edu.start_year || '—'} – ${edu.end_year || 'Present'}`
                : 'Duration editable via Admin Dashboard';

            return (
              <motion.article
                key={edu.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="relative rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-8"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-light)] text-[var(--accent)]">
                      <GraduationCap size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-[var(--text-primary)]">{heading}</h3>
                      <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
                        {edu.institution}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-muted)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
                    <Calendar size={13} />
                    {duration}
                  </span>
                </div>

                {edu.description && (
                  <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {edu.description}
                  </p>
                )}
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}