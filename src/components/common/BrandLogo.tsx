import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  showTagline?: boolean;
  size?: 'md' | 'lg';
}

export function BrandLogo({ to = '/', showTagline = false, size = 'md' }: BrandLogoProps) {
  const sizeClass =
    size === 'lg' ? 'text-2xl sm:text-[1.75rem]' : 'text-xl sm:text-[1.35rem]';

  return (
    <Link
      to={to}
      className="group inline-flex flex-col rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32D5F5]"
      aria-label="MatitanNova Home"
    >
      <span
        className={`relative font-display ${sizeClass} font-bold tracking-[-0.04em] text-white leading-none`}
      >
        <span>Matitan</span>
        <span className="bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-[#8257FF] bg-clip-text text-transparent">
          Nova
        </span>
        <span
          className="mt-1 block h-[2px] w-full origin-left scale-x-50 bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-transparent opacity-80 transition-transform duration-300 group-hover:scale-x-100"
          aria-hidden="true"
        />
      </span>
      {showTagline && (
        <span className="mt-1.5 text-[11px] font-medium tracking-[0.06em] text-[#94A3B8]">
          Innovating Today. Engineering Tomorrow.
        </span>
      )}
    </Link>
  );
}
