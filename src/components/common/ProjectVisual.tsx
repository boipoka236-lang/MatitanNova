import { useState } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';
import type { VisualTheme } from '../../data/projects';
import { resolveAssetUrl } from '../../lib/api';

interface ProjectVisualProps {
  theme?: VisualTheme;
  title: string;
  imageUrl?: string;
  thumbnails?: string[];
  interactive?: boolean;
}

const THEME_PALETTES: Record<
  VisualTheme,
  { bg: string; primary: string; secondary: string; badge: string }
> = {
  ai: {
    bg: 'from-[#080D19] via-[#141838] to-[#10182B]',
    primary: '#8257FF',
    secondary: '#32D5F5',
    badge: 'AI ENGINE',
  },
  saas: {
    bg: 'from-[#080D19] via-[#101D3D] to-[#10182B]',
    primary: '#2677FF',
    secondary: '#32D5F5',
    badge: 'SAAS CORE',
  },
  cloud: {
    bg: 'from-[#080D19] via-[#0E2438] to-[#10182B]',
    primary: '#32D5F5',
    secondary: '#8257FF',
    badge: 'CLOUD INFRA',
  },
  web: {
    bg: 'from-[#080D19] via-[#10182B] to-[#162244]',
    primary: '#2677FF',
    secondary: '#8257FF',
    badge: 'WEB PLATFORM',
  },
  mobile: {
    bg: 'from-[#080D19] via-[#1B133A] to-[#10182B]',
    primary: '#8257FF',
    secondary: '#32D5F5',
    badge: 'MOBILE APP',
  },
  design: {
    bg: 'from-[#080D19] via-[#10182B] to-[#192145]',
    primary: '#32D5F5',
    secondary: '#2677FF',
    badge: 'UI/UX SYSTEM',
  },
};

export function ProjectVisual({
  theme = 'web',
  title,
  imageUrl,
  thumbnails,
  interactive = true,
}: ProjectVisualProps) {
  const images = Array.from(
    new Set([...(thumbnails || []), ...(imageUrl ? [imageUrl] : [])].filter(Boolean)),
  );
  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = activeIdx < images.length ? activeIdx : 0;

  if (images.length > 0) {
    return (
      <div className="group/vis relative aspect-[16/10] w-full overflow-hidden bg-[#080D19]">
        <img
          src={resolveAssetUrl(images[safeIdx])}
          alt={`${title} preview ${safeIdx + 1}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080D19]/80 via-transparent to-transparent" />

        {interactive && images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActiveIdx((prev) => (prev - 1 + images.length) % images.length);
              }}
              aria-label="Previous project thumbnail"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#080D19]/75 p-1.5 text-white opacity-0 backdrop-blur transition-opacity group-hover/vis:opacity-100 hover:bg-[#2677FF]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActiveIdx((prev) => (prev + 1) % images.length);
              }}
              aria-label="Next project thumbnail"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#080D19]/75 p-1.5 text-white opacity-0 backdrop-blur transition-opacity group-hover/vis:opacity-100 hover:bg-[#2677FF]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#080D19]/80 px-2.5 py-1 backdrop-blur">
              <Images className="h-3 w-3 text-[#32D5F5]" />
              <span className="font-mono text-[10px] text-white">
                {safeIdx + 1}/{images.length}
              </span>
            </div>

            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Select thumbnail ${idx + 1}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveIdx(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === safeIdx ? 'w-4 bg-[#32D5F5]' : 'w-1.5 bg-white/40'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  const palette = THEME_PALETTES[theme] || THEME_PALETTES.web;

  return (
    <div
      className={`relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br ${palette.bg} p-4 select-none`}
      aria-label={`${title} preview`}
    >
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div
        className="absolute -right-8 -top-8 h-36 w-36 rounded-full opacity-45 blur-2xl"
        style={{ background: palette.primary }}
      />
      <div
        className="absolute -bottom-10 left-4 h-32 w-32 rounded-full opacity-35 blur-2xl"
        style={{ background: palette.secondary }}
      />

      <div className="relative flex h-full flex-col justify-between rounded-xl border border-white/15 bg-[#080D19]/80 p-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/75" />
            <span className="h-2 w-2 rounded-full bg-amber-400/75" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/75" />
          </div>
          <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] tracking-wider text-[#94A3B8]">
            {palette.badge}
          </span>
        </div>

        <svg viewBox="0 0 320 110" className="my-auto h-24 w-full" fill="none">
          <rect
            x="20"
            y="14"
            width="280"
            height="24"
            rx="6"
            fill="rgba(38,119,255,0.12)"
            stroke="rgba(50,213,245,0.35)"
          />
          <rect x="34" y="23" width="76" height="6" rx="3" fill={palette.secondary} />
          <rect
            x="20"
            y="48"
            width="132"
            height="48"
            rx="6"
            fill="rgba(255,255,255,0.03)"
            stroke="rgba(255,255,255,0.12)"
          />
          <rect
            x="168"
            y="48"
            width="132"
            height="48"
            rx="6"
            fill="rgba(255,255,255,0.03)"
            stroke="rgba(255,255,255,0.12)"
          />
          <path
            d="M34 80 L64 66 L94 74 L134 58"
            stroke={palette.primary}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="204" cy="72" r="14" stroke={palette.secondary} strokeWidth="2" />
          <rect x="230" y="64" width="54" height="5" rx="2.5" fill="rgba(148,163,184,0.45)" />
          <rect x="230" y="75" width="38" height="5" rx="2.5" fill="rgba(148,163,184,0.25)" />
        </svg>

        <div className="flex items-center justify-between font-mono text-[11px] text-[#94A3B8]">
          <span className="truncate">{title}</span>
          <span className="text-[#32D5F5]">MatitanNova</span>
        </div>
      </div>
    </div>
  );
}
