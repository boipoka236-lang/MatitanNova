import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Check,
  Cloud,
  Code2,
  Cpu,
  ExternalLink,
  FolderKanban,
  Github,
  Globe,
  Layers,
  LifeBuoy,
  Network,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import {
  PROCESS_STEPS,
  STRENGTHS,
  type ServiceDetail,
  type StrengthItem,
} from '../data/company';
import type { ProjectRecord } from '../data/projects';
import {
  fetchPublicProjects,
  fetchPublicServices,
  resolveAssetUrl,
} from '../lib/api';
import { useSiteSettings } from '../hooks/useSiteData';
import { SeoHead } from '../components/common/SeoHead';
import { SectionHeading } from '../components/common/SectionHeading';
import { HeroVisual } from '../components/sections/HeroVisual';
import { ProjectVisual } from '../components/common/ProjectVisual';

const SERVICE_ICONS: Record<string, typeof Globe> = {
  Globe,
  Smartphone,
  Code2,
  BrainCircuit,
  Cloud,
  Layers,
};

const STRENGTH_ICONS: Record<StrengthItem['iconName'], typeof Sparkles> = {
  Sparkles,
  Cpu,
  Network,
  Users,
  ShieldCheck,
  LifeBuoy,
};

export function HomePage() {
  const { settings } = useSiteSettings();
  const [services, setServices] = useState<ServiceDetail[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [activeProcessIdx, setActiveProcessIdx] = useState(0);

  useEffect(() => {
    fetchPublicServices()
      .then(setServices)
      .catch(() => {})
      .finally(() => setServicesLoading(false));

    fetchPublicProjects({ featured: true })
      .then((featured) => {
        if (featured.length > 0) {
          setProjects(featured.slice(0, 3));
        } else {
          return fetchPublicProjects().then((all) => setProjects(all.slice(0, 3)));
        }
      })
      .catch(() => {})
      .finally(() => setProjectsLoading(false));
  }, []);

  const cms = settings?.homepageContent;
  const founder = settings?.founderProfile;
  const activeStep = PROCESS_STEPS[activeProcessIdx];

  return (
    <>
      <SeoHead
        title={
          settings?.seoSettings?.defaultTitle ||
          'MatitanNova — Engineering the Future of Digital Innovation'
        }
        description={
          settings?.seoSettings?.defaultDescription || settings?.companyDescription || ''
        }
        canonicalPath="/"
      />

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#080D19] pb-24 pt-16 sm:pb-32 sm:pt-24">
        <div className="bg-grid-futuristic pointer-events-none absolute inset-0 opacity-70" />
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[940px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#2677FF]/22 via-[#8257FF]/12 to-transparent blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#32D5F5]/25 bg-[#10182B]/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#32D5F5] backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                {settings?.wordmarkSettings?.tagline || 'Innovating Today. Engineering Tomorrow.'}
              </div>

              <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.6rem] lg:leading-[1.06]">
                {cms?.heroHeadline || (
                  <>
                    Engineering the Future of{' '}
                    <span className="text-gradient">Digital Innovation.</span>
                  </>
                )}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#94A3B8] sm:mt-6 sm:text-lg">
                {cms?.heroDescription ||
                  'We build powerful digital experiences, intelligent software, and scalable technology solutions that help businesses move forward.'}
              </p>

              <p className="mt-4 font-mono text-[11px] tracking-wide text-[#32D5F5] sm:text-sm">
                {cms?.heroPillars || 'Software Development | AI Innovation | Digital Transformation'}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  to="/get-a-quote"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-[#8257FF] px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:brightness-110 active:scale-[0.98] sm:w-auto"
                >
                  Start Your Project
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#10182B] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#32D5F5]/45 hover:bg-white/10 sm:w-auto"
                >
                  Explore Our Work
                  <ArrowRight className="h-4 w-4 text-[#32D5F5]" />
                </Link>
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <HeroVisual />
            </div>
          </div>
        </div>
      </section>

      {/* 2. COMPANY INTRODUCTION */}
      <section className="relative border-y border-white/10 bg-[#10182B] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading
                align="left"
                eyebrow="Company Mission"
                title={cms?.introHeading || 'Technology Built Around Your Vision.'}
                description={
                  cms?.introDescription ||
                  settings?.companyDescription ||
                  'MatitanNova is a technology-driven software company focused on creating modern websites, mobile applications, intelligent software systems, AI-powered solutions, and scalable digital experiences.'
                }
              />
              <p className="mt-5 text-sm leading-relaxed text-[#94A3B8]">
                {cms?.aboutPageMission ||
                  'Our mission is to transform ideas into practical, powerful, and innovative digital products.'}
              </p>
              <Link
                to="/about"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#32D5F5] hover:underline"
              >
                Learn more about MatitanNova
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  title: 'Purpose-Built Software',
                  desc: 'Every product is architected cleanly around real business goals—never bloated generic templates.',
                },
                {
                  title: 'Engineering Rigor',
                  desc: 'Strict TypeScript contracts, modular backend APIs, input validation, and security-conscious design.',
                },
                {
                  title: 'AI & Modern Stacks',
                  desc: 'Pragmatic integration of intelligent automation, cloud deployment, and scalable MongoDB systems.',
                },
                {
                  title: 'Long-Term Partnership',
                  desc: 'Transparent milestones from discovery through deployment, plus dependable ongoing support.',
                },
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-white/10 bg-[#080D19]/80 p-6 transition-colors hover:border-[#32D5F5]/35"
                >
                  <span className="font-mono text-xs text-[#32D5F5]">0{i + 1}</span>
                  <h3 className="mt-2 font-display text-lg font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION (BACKEND POWERED) */}
      <section className="relative bg-[#080D19] py-24 sm:py-28">
        <div className="bg-grid-futuristic pointer-events-none absolute inset-0 opacity-45" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Services"
            title={cms?.servicesSectionTitle || 'Full-Cycle Software & Digital Engineering'}
            description="Active capabilities managed live from the MatitanNova backend platform."
          />

          {servicesLoading ? (
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-3xl border border-white/10 bg-[#10182B]/60"
                />
              ))}
            </div>
          ) : (
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => {
                const Icon = SERVICE_ICONS[service.iconName] || Code2;
                const serviceName = service.name || service.title || 'Service';
                return (
                  <motion.div
                    key={service.slug}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: index * 0.05 }}
                    className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#10182B]/75 p-7 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#32D5F5]/45 hover:shadow-glow"
                  >
                    <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#2677FF]/10 blur-2xl transition-opacity group-hover:opacity-100 opacity-0" />

                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2677FF] to-[#32D5F5] text-white shadow-glow">
                      <Icon className="h-6 w-6" />
                    </div>

                    <h3 className="mt-6 font-display text-xl font-bold uppercase tracking-tight text-white">
                      {serviceName}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                      {service.tagline || service.description}
                    </p>

                    <ul className="mt-6 flex-1 space-y-2.5 border-t border-white/10 pt-5 text-sm text-slate-200">
                      {service.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5">
                          <Check className="h-4 w-4 shrink-0 text-[#32D5F5]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 pt-2">
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#32D5F5] transition-colors group-hover:text-white"
                      >
                        Explore {serviceName}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. WHY MATITANNOVA? */}
      <section className="border-y border-white/10 bg-[#10182B] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why MatitanNova?"
            title="Built on Modern Standards and Honest Engineering"
            description="Focused software architecture, transparent communication, and reliable execution."
          />

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {STRENGTHS.map((item, idx) => {
              const Icon = STRENGTH_ICONS[item.iconName];
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  className="rounded-3xl border border-white/10 bg-[#080D19]/75 p-7 transition-colors hover:border-[#2677FF]/45"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#32D5F5]/25 bg-[#2677FF]/10 text-[#32D5F5]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FEATURED PROJECTS (100% BACKEND DRIVEN) */}
      <section className="relative bg-[#080D19] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              align="left"
              eyebrow="Featured Projects"
              title="Published Builds & Architecture"
              description="Projects managed and published live from the MatitanNova Admin Control Panel."
            />
            <Link
              to="/projects"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-[#10182B] px-5 py-3 text-sm font-semibold text-white hover:border-[#32D5F5]/45"
            >
              View All Projects
              <ArrowRight className="h-4 w-4 text-[#32D5F5]" />
            </Link>
          </div>

          {projectsLoading ? (
            <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-3xl border border-white/10 bg-[#10182B]/60"
                />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="mt-12 rounded-3xl border border-dashed border-white/15 bg-[#10182B]/50 p-12 text-center">
              <FolderKanban className="mx-auto h-9 w-9 text-[#32D5F5]" />
              <p className="mt-3 font-display text-lg font-bold text-white">
                No Published Projects Yet
              </p>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Add and publish projects in the Admin Control Panel to showcase them here automatically.
              </p>
            </div>
          ) : (
            <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <article
                  key={project._id || project.slug}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#10182B]/80 transition-all duration-300 hover:-translate-y-1 hover:border-[#32D5F5]/45 hover:shadow-glow"
                >
                  <div className="relative">
                    <ProjectVisual
                      theme={project.visualTheme}
                      title={project.title}
                      imageUrl={project.thumbnail}
                      thumbnails={project.thumbnails}
                    />
                    <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[#080D19]/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                        {project.category}
                      </span>
                      {project.label && (
                        <span className="rounded-full border border-[#8257FF]/40 bg-[#080D19]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-violet-200 backdrop-blur">
                          {project.label}
                        </span>
                      )}
                      {project.isSample && (
                        <span className="rounded-full border border-[#32D5F5]/40 bg-[#080D19]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#32D5F5] backdrop-blur">
                          Sample Showcase
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-white">
                      {project.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#94A3B8]">
                      {project.shortDescription || project.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {(project.technologies || []).slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-white/10 bg-[#080D19]/80 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 flex items-center gap-2.5 border-t border-white/10 pt-5">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-4 py-2.5 text-xs font-semibold text-white hover:brightness-110"
                      >
                        View Project
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 text-xs font-semibold text-white hover:border-[#32D5F5]/40"
                        >
                          Live
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} GitHub`}
                          className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-[#080D19] p-2.5 text-white hover:border-[#8257FF]/45"
                        >
                          <Github className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. INTERACTIVE DEVELOPMENT PROCESS */}
      <section className="border-y border-white/10 bg-[#10182B] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Development Process"
            title="Six Stages from Concept to Production"
            description="Select any stage below to inspect how MatitanNova executes engineering delivery."
          />

          {/* Interactive Stage Tabs */}
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {PROCESS_STEPS.map((item, idx) => {
              const selected = idx === activeProcessIdx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveProcessIdx(idx)}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? 'border-[#32D5F5]/60 bg-gradient-to-br from-[#2677FF]/20 to-[#8257FF]/20 shadow-glow'
                      : 'border-white/10 bg-[#080D19]/70 hover:border-white/25'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold ${
                      selected ? 'text-[#32D5F5]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {item.step}
                  </span>
                  <p className="mt-1.5 font-display text-sm font-bold text-white">
                    {item.title}
                  </p>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mt-6 grid items-center gap-6 rounded-3xl border border-white/15 bg-[#080D19]/85 p-7 sm:grid-cols-12 sm:p-9"
            >
              <div className="sm:col-span-8">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#32D5F5]">
                  Stage {activeStep.step}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  {activeStep.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                  {activeStep.description}
                </p>
              </div>
              <div className="rounded-2xl border border-[#32D5F5]/25 bg-[#10182B] p-5 sm:col-span-4">
                <span className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  Stage Output
                </span>
                <p className="mt-1 font-display text-base font-bold text-[#32D5F5]">
                  {activeStep.deliverable}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 7. FOUNDER INTRODUCTION */}
      <section className="bg-[#080D19] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Founder Spotlight"
            title="Meet the Mind Behind MatitanNova."
          />

          <div className="mt-12 rounded-[32px] border border-white/15 bg-gradient-to-br from-[#10182B] via-[#080D19] to-[#141838] p-6 shadow-2xl sm:p-10 lg:p-12">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="mx-auto max-w-[290px] rounded-3xl border border-white/10 bg-[#080D19]/80 p-5 text-center">
                  {founder?.profilePicture ? (
                    <img
                      src={resolveAssetUrl(founder.profilePicture)}
                      alt={founder.name}
                      className="aspect-[4/5] w-full rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[4/5] flex-col items-center justify-center rounded-2xl border border-dashed border-[#32D5F5]/35 bg-[#10182B]/70 p-6">
                      <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-[#2677FF]/30 via-[#8257FF]/30 to-[#32D5F5]/30 text-[#32D5F5]">
                        <User className="h-12 w-12" />
                      </div>
                      <p className="mt-5 font-display text-base font-bold text-white">
                        {founder?.name || 'Nilothpol Koner'}
                      </p>
                      <p className="mt-1 text-xs text-[#94A3B8]">
                        {founder?.designation || 'Founder & Chief Executive Officer'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-8">
                <h3 className="font-display text-3xl font-bold text-white sm:text-4xl">
                  {founder?.name || 'Nilothpol Koner'}
                </h3>
                <p className="mt-1.5 text-base font-semibold text-[#32D5F5]">
                  {founder?.designation || 'Founder & Chief Executive Officer'}
                </p>

                <p className="mt-5 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
                  {founder?.biography ||
                    'Nilothpol Koner is the founder of MatitanNova, driven by a passion for software engineering, technology innovation, and building digital solutions. His vision is to develop technology that solves meaningful real-world problems.'}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {(founder?.technicalSkills?.slice(0, 6) || []).map((cat) => (
                    <span
                      key={cat.category}
                      className="rounded-lg border border-white/10 bg-[#10182B] px-3 py-1.5 font-mono text-xs text-slate-200"
                    >
                      {cat.category}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/founder"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-[#8257FF] px-6 py-3.5 text-sm font-semibold text-white shadow-glow hover:brightness-110"
                  >
                    View Full Portfolio
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={
                      founder?.socialLinks?.linkedin ||
                      'https://linkedin.com/in/nilothpol-koner-b2246a293'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#10182B] px-5 py-3.5 text-sm font-semibold text-white hover:border-[#2677FF]/50"
                  >
                    LinkedIn Profile
                    <ExternalLink className="h-4 w-4 text-[#32D5F5]" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CTA SECTION */}
      <section className="relative overflow-hidden border-t border-white/10 bg-[#10182B] py-24 sm:py-28">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#2677FF]/12 via-[#8257FF]/10 to-[#32D5F5]/12 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#32D5F5]/25 bg-[#080D19]/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#32D5F5]">
            Ready to Build
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {cms?.ctaHeadline || (
              <>
                Your Vision. Our Technology.{' '}
                <span className="text-gradient">Infinite Possibilities.</span>
              </>
            )}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
            {cms?.ctaDescription ||
              "Let's collaborate to transform your next big idea into a powerful digital product."}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-[#8257FF] px-7 py-4 text-sm font-semibold text-white shadow-glow hover:brightness-110"
            >
              {cms?.ctaButtonText || 'Start a Conversation'}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/get-a-quote"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#080D19] px-7 py-4 text-sm font-semibold text-white hover:border-[#32D5F5]/50"
            >
              Request Project Quote
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
