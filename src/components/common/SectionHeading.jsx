import { motion } from 'framer-motion';

export default function SectionHeading({ eyebrow, title, description }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.38, ease: 'easeOut' }}
      className="max-w-2xl"
    >
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[var(--accent-deep)] sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2.5 text-base leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}
    </motion.div>
  );
}