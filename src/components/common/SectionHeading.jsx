export default function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="max-w-2xl border-l-4 border-[var(--accent)] pl-4">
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
    </div>
  );
}