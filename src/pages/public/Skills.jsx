import { motion } from 'framer-motion';
import { BarChart3, Brain, Code2, Globe, Wrench } from 'lucide-react';
import SectionHeading from '../../components/common/SectionHeading';
import SkillIconBadge from '../../components/portfolio/SkillIconBadge';
import { usePortfolio } from '../../context/PortfolioContext';
import { SKILL_CATEGORIES } from '../../lib/defaultData';

const CATEGORY_ICONS = {
  Programming: Code2,
  'Data Science': BarChart3,
  'Machine Learning': Brain,
  Development: Globe,
  Tools: Wrench,
};

export default function Skills() {
  const { skills, loading } = usePortfolio();

  const extraCategories = [...new Set(skills.map((s) => s.category))].filter(
    (cat) => !SKILL_CATEGORIES.includes(cat)
  );
  const allCategories = [...SKILL_CATEGORIES, ...extraCategories];

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Technical Stack"
        title="Skills"
        description="Technologies and tools organized by domain. Loaded live from PostgreSQL."
      />

      {loading && skills.length === 0 ? (
        <p className="mt-10 text-sm text-[var(--text-secondary)]">Loading skills...</p>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {allCategories.map((category, idx) => {
            const items = skills.filter((s) => s.category === category);
            if (items.length === 0) return null;
            const Icon = CATEGORY_ICONS[category] || Code2;

            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="soft-card p-6 transition hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">{category}</h3>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4">
                  {items.map((skill, sIdx) => (
                    <motion.div
                      key={skill.id}
                      initial={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: idx * 0.06 + sIdx * 0.035 }}
                      className="group flex flex-col items-center text-center"
                    >
                      <SkillIconBadge name={skill.name} iconUrl={skill.icon_url} size="lg" />
                      <p className="mt-2.5 text-sm font-semibold text-[var(--text-primary)]">
                        {skill.name}
                      </p>
                      {skill.level && (
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {skill.level}
                        </p>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}