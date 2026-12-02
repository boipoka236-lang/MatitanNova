import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Cpu, Cloud, Sparkles, ShieldCheck, Layers } from 'lucide-react';

const LAYER_TABS = [
  {
    id: 'network',
    label: 'Digital Core',
    icon: Sparkles,
    badge: 'Active Mesh',
    metrics: [
      { k: 'Architecture', v: 'Modular' },
      { k: 'Data Layer', v: 'MongoDB Atlas' },
      { k: 'Transport', v: 'TLS + JWT' },
    ],
  },
  {
    id: 'ai',
    label: 'AI Systems',
    icon: Cpu,
    badge: 'Inference',
    metrics: [
      { k: 'Pipelines', v: 'Automated' },
      { k: 'Validation', v: 'Strict Zod' },
      { k: 'Telemetry', v: 'Observable' },
    ],
  },
  {
    id: 'cloud',
    label: 'Cloud Stack',
    icon: Cloud,
    badge: 'Scalable',
    metrics: [
      { k: 'Frontend', v: 'Vercel Edge' },
      { k: 'API Tier', v: 'Node / Express' },
      { k: 'Security', v: 'Rate Limited' },
    ],
  },
] as const;

export function HeroVisual() {
  const [tabIdx, setTabIdx] = useState(0);
  const reduceMotion = useReducedMotion();
  const active = LAYER_TABS[tabIdx];

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      {/* Subtle electric blue / cyan / violet aura */}
      <div
        className="pointer-events-none absolute -inset-8 rounded-[40px] bg-gradient-to-tr from-[#2677FF]/25 via-[#8257FF]/20 to-[#32D5F5]/20 blur-3xl"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#10182B]/85 p-4 shadow-[0_24px_80px_-16px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:p-6"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5 sm:pb-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400/80" />
            <span className="ml-1 truncate font-mono text-[11px] text-[#94A3B8] sm:ml-2 sm:text-xs">
              matitannova://core-mesh
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#32D5F5]/30 bg-[#32D5F5]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#32D5F5] sm:text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#32D5F5] animate-pulse" />
            {active.badge}
          </span>
        </div>

        {/* Layer selector */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 sm:gap-2" role="tablist" aria-label="Technology layers">
          {LAYER_TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const selected = idx === tabIdx;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTabIdx(idx)}
                className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-semibold transition-all sm:gap-1.5 sm:px-3 sm:text-xs ${
                  selected
                    ? 'border-[#32D5F5]/50 bg-gradient-to-r from-[#2677FF]/25 to-[#8257FF]/25 text-white'
                    : 'border-white/10 bg-[#080D19]/60 text-[#94A3B8] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#32D5F5]" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Futuristic Abstract 3D Isometric Mesh & Interconnected Network */}
        <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#080D19] p-3 sm:p-4">
          <svg
            viewBox="0 0 460 220"
            className="h-40 w-full sm:h-52"
            fill="none"
            aria-label="Futuristic interconnected technology topology"
          >
            <defs>
              <linearGradient id="isoGrad1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2677FF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#32D5F5" stopOpacity="0.15" />
              </linearGradient>
              <linearGradient id="isoGrad2" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8257FF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#2677FF" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            {/* Perspective grid lines */}
            <path
              d="M40 180 L230 105 L420 180 M90 198 L230 135 L370 198 M230 22 V198"
              stroke="rgba(148,163,184,0.14)"
              strokeWidth="1"
            />

            {/* Isometric 3D stacked layers */}
            <motion.polygon
              animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              points="230,118 320,152 230,186 140,152"
              fill="url(#isoGrad2)"
              stroke="#8257FF"
              strokeOpacity="0.55"
              strokeWidth="1.5"
            />
            <motion.polygon
              animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.25 }}
              points="230,74 320,108 230,142 140,108"
              fill="url(#isoGrad1)"
              stroke="#2677FF"
              strokeOpacity="0.7"
              strokeWidth="1.5"
            />
            <motion.polygon
              animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              points="230,28 310,58 230,88 150,58"
              fill="rgba(50,213,245,0.14)"
              stroke="#32D5F5"
              strokeWidth="1.75"
            />

            {/* Interconnected outer network nodes */}
            <path
              d="M68 62 L150 58 M68 148 L140 108 M392 62 L310 58 M392 148 L320 108"
              stroke="rgba(50,213,245,0.4)"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />

            {!reduceMotion && (
              <>
                <motion.circle
                  r="3.5"
                  fill="#32D5F5"
                  animate={{ cx: [68, 150], cy: [62, 58] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.circle
                  r="3.5"
                  fill="#8257FF"
                  animate={{ cx: [392, 310], cy: [62, 58] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                />
                <motion.circle
                  r="3.5"
                  fill="#2677FF"
                  animate={{ cx: [68, 140], cy: [148, 108] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 1.0 }}
                />
              </>
            )}

            <circle cx="68" cy="62" r="7" fill="#10182B" stroke="#32D5F5" strokeWidth="2" />
            <circle cx="68" cy="148" r="7" fill="#10182B" stroke="#2677FF" strokeWidth="2" />
            <circle cx="392" cy="62" r="7" fill="#10182B" stroke="#8257FF" strokeWidth="2" />
            <circle cx="392" cy="148" r="7" fill="#10182B" stroke="#32D5F5" strokeWidth="2" />
            <circle cx="230" cy="58" r="6" fill="#32D5F5" />
          </svg>
        </div>

        {/* Bottom telemetry strip */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
          {active.metrics.map((m) => (
            <div
              key={m.k}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080D19]/75 px-3 py-2 sm:block sm:py-2.5"
            >
              <p className="text-[11px] text-[#94A3B8]">{m.k}</p>
              <p className="text-xs font-semibold text-white sm:mt-0.5">{m.v}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Selective subtle floating badges */}
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#10182B]/90 px-4 py-3 backdrop-blur-xl sm:absolute sm:-bottom-5 sm:-left-5 sm:mt-0"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2677FF]/15 text-[#32D5F5]">
          <Layers className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-semibold text-white">Full-Stack Architecture</p>
          <p className="text-[11px] text-[#94A3B8]">Web · Mobile · AI · Cloud</p>
        </div>
      </motion.div>

      <motion.div
        animate={reduceMotion ? undefined : { y: [0, 5, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
        className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-[#10182B]/90 px-4 py-2.5 backdrop-blur-xl sm:flex sm:absolute sm:-right-4 sm:top-16"
      >
        <ShieldCheck className="h-4 w-4 text-[#32D5F5]" />
        <span className="text-xs font-medium text-white">Security-First Systems</span>
      </motion.div>
    </div>
  );
}
