import { motion } from 'framer-motion';
import { BarChart3, Brain, Code2, Globe, Wrench } from 'lucide-react';
import SectionHeading from '../../components/common/SectionHeading';
import { DEFAULT_SKILLS, SKILL_CATEGORIES } from '../../lib/defaultData';

const CATEGORY_ICONS = {
  Programming: Code2,
  'Data Science': BarChart3,
  'Machine Learning': Brain,
  Development: Globe,
  Tools: Wrench,
};

export default function Skills() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Technical Stack"
        title="Skills"
        description="Technologies and tools organized by domain. Manageable anytime from the Admin Dashboard."
      />

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SKILL_CATEGORIES.map((category, idx) => {
          const items = DEFAULT_SKILLS.filter((s) => s.category === category);
          if (items.length === 0) return null;
          const Icon = CATEGORY_ICONS[category] || Code2;

          return (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--accent)]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
                  <Icon size={20} />
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{category}</h3>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {items.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-md border border-[var(--border-color)] bg-[var(--bg-muted)] px-3 py-1.5 text-sm font-medium text-[var(--text-primary)]"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}