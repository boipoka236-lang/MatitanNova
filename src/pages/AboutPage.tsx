import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Cpu, Layers, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { STRENGTHS } from '../data/company';
import { useSiteSettings } from '../hooks/useSiteData';
import { SeoHead } from '../components/common/SeoHead';
import { SectionHeading } from '../components/common/SectionHeading';

export function AboutPage() {
  const { settings } = useSiteSettings();
  const cms = settings?.homepageContent;
  const founder = settings?.founderProfile;

  return (
    <>
      <SeoHead
        title={`About ${settings?.companyName || 'MatitanNova'} — Innovating Today. Engineering Tomorrow.`}
        description={settings?.companyDescription || ''}
        canonicalPath="/about"
      />

      <section className="relative overflow-hidden bg-[#080D19] py-20 sm:py-28">
        <div className="bg-grid-futuristic pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={`About ${settings?.companyName || 'MatitanNova'}`}
            title={cms?.introHeading || 'Engineering Digital Products with Clarity and Purpose'}
            description={
              settings?.companyDescription ||
              'A technology-driven software company focused on creating modern websites, mobile applications, intelligent software systems, AI-powered solutions, and scalable digital experiences.'
            }
          />

          <div className="mt-16 grid gap-8 lg:grid-cols-3">
            {[
              {
                icon: Compass,
                title: 'Our Mission',
                body:
                  cms?.aboutPageMission ||
                  'Our mission is to transform ideas into practical, powerful, and innovative digital products.',
              },
              {
                icon: Sparkles,
                title: 'Our Vision',
                body: 'To build a globally respected technology company known for clean architecture, dependable AI integration, and thoughtful user experience.',
              },
              {
                icon: ShieldCheck,
                title: 'Our Engineering Ethos',
                body: 'Honest communication, maintainable codebases, security-first API design, and zero shortcuts on quality assurance.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-3xl border border-white/10 bg-[#10182B]/80 p-8"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2677FF]/15 text-[#32D5F5]">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h2 className="mt-5 font-display text-xl font-bold text-white">{card.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">{card.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#10182B] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Core Principles"
            title="Why Teams Partner with MatitanNova"
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {STRENGTHS.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-white/10 bg-[#080D19]/75 p-6"
              >
                <div className="flex items-center gap-2.5 text-[#32D5F5]">
                  <Cpu className="h-4 w-4" />
                  <h3 className="font-display text-base font-bold text-white">{s.title}</h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">{s.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-white/10 bg-[#080D19]/90 p-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#32D5F5]">
                <Users className="h-4 w-4" />
                Leadership
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-white">
                Founded by {founder?.name || 'Nilothpol Koner'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                {founder?.biography ||
                  'Driven by a passion for software engineering, technology innovation, and building meaningful digital solutions.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/founder"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#10182B] px-5 py-3 text-sm font-semibold text-white hover:border-[#32D5F5]/45"
              >
                <Layers className="h-4 w-4 text-[#32D5F5]" />
                Founder Portfolio
              </Link>
              <Link
                to="/get-a-quote"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-5 py-3 text-sm font-semibold text-white shadow-glow"
              >
                Start a Project
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
