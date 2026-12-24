import { motion } from 'framer-motion';
import { Compass, GraduationCap, Sparkles, User } from 'lucide-react';
import SectionHeading from '../../components/common/SectionHeading';
import { usePortfolio } from '../../context/PortfolioContext';
import { TECHNICAL_INTERESTS } from '../../lib/defaultData';

export default function About() {
  const { profile, education } = usePortfolio();
  const primaryEdu = education[0];
  const primaryBranch = primaryEdu?.branch?.trim();
  const primaryHeading = primaryEdu
    ? primaryBranch
      ? `${primaryEdu.degree} in ${primaryBranch}`
      : primaryEdu.degree
    : '';

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="About Me"
        title="Introduction & Background"
        description="Get to know my academic background, technical focus, and learning direction."
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="soft-card p-6"
          >
            <div className="flex items-center gap-2.5 text-[var(--accent)]">
              <User size={18} />
              <h3 className="text-base font-bold text-[var(--text-primary)]">Personal Introduction</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {profile.intro}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.13 }}
            className="soft-card p-6"
          >
            <div className="flex items-center gap-2.5 text-[var(--accent)]">
              <Sparkles size={18} />
              <h3 className="text-base font-bold text-[var(--text-primary)]">Biography</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {profile.biography}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.21 }}
            className="soft-card p-6"
          >
            <div className="flex items-center gap-2.5 text-[var(--accent)]">
              <Compass size={18} />
              <h3 className="text-base font-bold text-[var(--text-primary)]">Career Direction</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Working toward roles in AI/ML Engineering and Software Development by strengthening
              fundamentals in Python, C++, Data Structures & Algorithms, SQL, Machine Learning,
              and Full-Stack Web Development.
            </p>
          </motion.div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          {primaryEdu && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="soft-card p-6"
            >
              <div className="flex items-center gap-2.5 text-[var(--accent)]">
                <GraduationCap size={18} />
                <h3 className="text-base font-bold text-[var(--text-primary)]">Education</h3>
              </div>
              <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                {primaryHeading}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{primaryEdu.institution}</p>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18 }}
            className="soft-card p-6"
          >
            <h3 className="text-base font-bold text-[var(--text-primary)]">Technical Interests</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {TECHNICAL_INTERESTS.map((interest, idx) => (
                <motion.span
                  key={interest}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25, delay: 0.22 + idx * 0.03 }}
                  className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  {interest}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}