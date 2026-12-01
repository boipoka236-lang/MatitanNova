import { motion } from 'framer-motion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: SectionHeadingProps) {
  const isCenter = align === 'center';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      className={isCenter ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl text-left'}
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-[#32D5F5]/25 bg-[#2677FF]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#32D5F5]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#32D5F5]" />
        {eyebrow}
      </span>
      <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.14]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
          {description}
        </p>
      )}
    </motion.div>
  );
}
