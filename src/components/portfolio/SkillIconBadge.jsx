import { useState } from 'react';
import { Code2 } from 'lucide-react';
import { resolveSkillIconUrl } from '../../lib/skillIcons';

function SkillImage({ src, alt, imgClassName }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <Code2 size={24} className="text-[#1d4ed8]" />;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={imgClassName}
    />
  );
}

export default function SkillIconBadge({ name, iconUrl = '', size = 'lg' }) {
  const src = resolveSkillIconUrl(name, iconUrl);

  const wrapperClass =
    size === 'sm'
      ? 'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef4fc] dark:bg-slate-100'
      : 'flex h-16 w-16 items-center justify-center rounded-full bg-[#eef4fc] shadow-xs transition group-hover:scale-105 dark:bg-slate-100';

  const imgClass = size === 'sm' ? 'h-6 w-6 object-contain' : 'h-9 w-9 object-contain';

  return (
    <div className={wrapperClass}>
      {src ? (
        <SkillImage key={src} src={src} alt={`${name} logo`} imgClassName={imgClass} />
      ) : (
        <Code2 size={size === 'sm' ? 18 : 24} className="text-[#1d4ed8]" />
      )}
    </div>
  );
}