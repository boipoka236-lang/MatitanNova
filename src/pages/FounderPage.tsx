
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Code2,
  Compass,
  Download,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Printer,
  RefreshCw,
  Sparkles,
  User,
  X,
} from 'lucide-react';

import { useSiteSettings } from '../hooks/useSiteData';
import { resolveAssetUrl } from '../lib/api';
import { SeoHead } from '../components/common/SeoHead';
import { SectionHeading } from '../components/common/SectionHeading';
import { ProjectVisual } from '../components/common/ProjectVisual';
import { EnquiryForm } from '../components/sections/EnquiryForm';





interface FounderSocialLinks {
  linkedin?: string;
  github?: string;
  email?: string;
}

interface FounderSkill {
  name: string;
  level: number;
}

interface FounderSkillCategory {
  category: string;
  skills?: FounderSkill[];
}

interface FounderEducation {
  degree: string;
  institution: string;
  period: string;
  focus?: string;
}

interface FounderExperience {
  title: string;
  organization: string;
  period: string;
  location?: string;
  summary: string;
}

interface FounderProject {
  title: string;
  description: string;
  category?: string;
  screenshot?: string;
  technologies?: string[];
  githubUrl?: string;
  liveUrl?: string;
}

interface FounderProfile {
  name?: string;
  designation?: string;
  heroSubtitle?: string;
  heroIntro?: string;
  biography?: string;
  resumeSummary?: string;
  profilePicture?: string;
  socialLinks?: FounderSocialLinks;
  technicalSkills?: FounderSkillCategory[];
  education?: FounderEducation[];
  experience?: FounderExperience[];
  featuredProjects?: FounderProject[];
}



const DEFAULT_PROFILE_IMAGE =
  'https://i.ibb.co/mFdH8fJv/Whats-App-Image-2026-12-01-at-6-15-33-PM.jpg';

const DEFAULT_LINKEDIN =
  'https://linkedin.com/in/nilothpol-koner-b2246a293';

const DEFAULT_GITHUB = 'https://github.com/nilothpolkoner';

const FOUNDER_RESUME_DATA = {
  name: 'NILOTHPOL KONER',
  subtitle: 'Software Engineer | Founder & CEO',
  email: 'boipoka236@gmail.com',
  linkedin: 'https://linkedin.com/in/nilothpol-koner-b2246a293',
  github: 'https://github.com/nilothpolkoner',
  summary:
    'Full-stack software engineer and technology entrepreneur with experience building web applications, cloud-connected products, and interactive user experiences. Familiar with React, TypeScript, JavaScript, Node.js, Express.js, MongoDB Atlas, REST APIs, authentication, and applied AI workflows. Founder and CEO of MatitanNova, focused on developing websites, mobile applications, custom software, and cloud-based solutions.',
  skills: [
    { category: 'Frontend Development', items: 'React, React Router, Next.js, Tailwind CSS, Framer Motion' },
    { category: 'Backend Development', items: 'Node.js, Express.js, REST APIs, JWT Authentication, Role-Based Access Control (RBAC), Zod Validation' },
    { category: 'Programming Languages', items: 'Java, JavaScript (ES2023+), Python, SQL, C' },
    { category: 'Databases', items: 'MongoDB Atlas, Mongoose, PostgreSQL, Redis' },
    { category: 'AI & Machine Learning', items: 'AI Application Engineering, Retrieval and Automation Pipelines, Machine Learning Foundations, Sentiment Analysis' },
    { category: 'Cloud & Deployment', items: 'Vercel, Render, Docker, Linux, Cloud Data Storage' },
    { category: 'UI/UX', items: 'Figma, Wireframing, Design Systems, Accessible UI (WCAG)' },
  ],
  experience: [
    {
      title: 'Founder & Chief Executive Officer | MatitanNova',
      period: '2026 – Present',
      summary:
        'Founded MatitanNova to develop modern websites, mobile applications, custom software, AI-powered workflows, and cloud-based systems for businesses.',
    },
  ],
  projects: [
    {
      title: 'Love One | Dating and Social Connection Application',
      bullets: [
        'Developed a dating application designed to help users discover and connect with other people.',
        'Includes an in-app chat feature to support direct communication between users.',
        'Uses cloud-based data storage to store and manage application data.',
      ],
    },
    {
      title: 'Moviezilla | Movie Streaming Platform',
      bullets: [
        'Built a movie-streaming platform inspired by popular subscription-based streaming services.',
        'Integrated sentiment analysis to interpret user feedback and support more interactive experiences on the platform.',
        'Designed the platform around user engagement and interaction with movie content.',
      ],
    },
  ],
  education: [
    'Bachelor of Technology (B.Tech), Computer Science | NSHM Knowledge Campus | 65%',
    'Higher Secondary (HS) | 78%',
    'Madhyamik (Secondary Examination) | 83%',
  ],
};

const DEFAULT_EMAIL = 'matridas.boipoka@matitannova.com';

export function FounderPage() {
  const { settings, loading, error, reload } = useSiteSettings();

  const [resumeOpen, setResumeOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

const founder = (settings?.founderProfile ?? {}) as FounderProfile;

  const name = founder.name || 'Nilothpol Koner';

  const designation =
    founder.designation || 'Founder & Chief Executive Officer';

  const heroSubtitle =
    founder.heroSubtitle ||
    'Software Engineer | Founder & CEO | Technology Enthusiast';

  const heroIntro =
    founder.heroIntro ||
    "I'm a software engineer and the founder of MatitanNova. I enjoy transforming ideas into real-world software products, exploring modern technologies, and developing solutions that combine creativity with engineering.";

  const biography = founder.biography || '';

  const linkedinUrl =
    founder.socialLinks?.linkedin ||
    settings?.socialLinks?.linkedin ||
    DEFAULT_LINKEDIN;

  const githubUrl =
    founder.socialLinks?.github ||
    settings?.socialLinks?.github ||
    DEFAULT_GITHUB;

  const email =
    founder.socialLinks?.email ||
    settings?.companyEmail ||
    DEFAULT_EMAIL;

  const profileImage = founder.profilePicture
    ? resolveAssetUrl(founder.profilePicture)
    : DEFAULT_PROFILE_IMAGE;

  const skillCategories = Array.isArray(founder.technicalSkills)
    ? founder.technicalSkills
    : [];

  const educationList: FounderEducation[] =
    Array.isArray(founder.education) && founder.education.length > 0
      ? founder.education
      : [
          {
            degree: 'Bachelor of Technology (B.Tech), Computer Science',
            institution: 'NSHM Knowledge Campus',
            period: '65%',
          },
          {
            degree: 'Higher Secondary (HS)',
            institution: 'Secondary / Higher Secondary Board',
            period: '78%',
          },
          {
            degree: 'Madhyamik (Secondary Examination)',
            institution: 'Secondary Board',
            period: '83%',
          },
        ];

  const experienceList: FounderExperience[] =
    Array.isArray(founder.experience) && founder.experience.length > 0
      ? founder.experience
      : [
          {
            title: 'Founder & Chief Executive Officer',
            organization: 'MatitanNova',
            period: '2026 – Present',
            location: 'India · Global',
            summary:
              'Founded MatitanNova to develop modern websites, mobile applications, custom software, AI-powered workflows, and cloud-based systems for businesses.',
          },
        ];

  const personalProjects: FounderProject[] =
    Array.isArray(founder.featuredProjects) && founder.featuredProjects.length > 0
      ? founder.featuredProjects
      : [
          {
            title: 'Love One',
            category: 'Dating & Social Connection Application',
            description:
              'Developed a dating application designed to help users discover and connect with other people. Includes an in-app chat feature for direct communication and uses cloud-based data storage.',
            technologies: ['Cloud Data Storage', 'In-App Chat', 'Mobile / Web'],
            githubUrl: DEFAULT_GITHUB,
          },
          {
            title: 'Moviezilla',
            category: 'Movie Streaming Platform',
            description:
              'Built a movie-streaming platform inspired by subscription-based streaming services. Integrated sentiment analysis to interpret user feedback and support interactive experiences.',
            technologies: ['Streaming UI', 'Sentiment Analysis', 'Full-Stack'],
            githubUrl: DEFAULT_GITHUB,
          },
        ];

const safeUrl = (url: unknown): string => {
  if (typeof url !== 'string') return '';

  const trimmedUrl = url.trim();

  return /^https?:\/\//i.test(trimmedUrl)
    ? trimmedUrl
    : '';
};


  const handleDownloadResume = () => {
    const text = [
      FOUNDER_RESUME_DATA.name,
      FOUNDER_RESUME_DATA.subtitle,
      `Email: ${FOUNDER_RESUME_DATA.email}  |  LinkedIn: ${FOUNDER_RESUME_DATA.linkedin}  |  GitHub: ${FOUNDER_RESUME_DATA.github}`,
      '',
      'PROFESSIONAL SUMMARY',
      FOUNDER_RESUME_DATA.summary,
      '',
      'TECHNICAL SKILLS',
      ...FOUNDER_RESUME_DATA.skills.map((s) => `${s.category}: ${s.items}`),
      '',
      'PROFESSIONAL EXPERIENCE',
      ...FOUNDER_RESUME_DATA.experience.map(
        (e) => `${e.title}  |  ${e.period}\n${e.summary}`
      ),
      '',
      'SELECTED PROJECTS',
      ...FOUNDER_RESUME_DATA.projects.map(
        (p) => `${p.title}\n${p.bullets.map((b) => `- ${b}`).join('\n')}`
      ),
      '',
      'EDUCATION',
      ...FOUNDER_RESUME_DATA.education,
      '',
      'PROFESSIONAL LINKS',
      `LinkedIn: ${FOUNDER_RESUME_DATA.linkedin}`,
      `GitHub: ${FOUNDER_RESUME_DATA.github}`,
    ].join('\n');

    const blob = new Blob([text], {
      type: 'text/plain;charset=utf-8',
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = `${name.replace(/\s+/g, '-')}-Resume.txt`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
  };

  if (loading && !settings) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-[#080D19] text-sm text-[#94A3B8]">
        Loading founder profile from backend...
      </section>
    );
  }

  if (error && !settings) {
    return (
      <section className="flex min-h-[70vh] flex-col items-center justify-center bg-[#080D19] px-4 text-center">
        <p className="text-sm text-rose-300">{error}</p>

        <button
          type="button"
          onClick={reload}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2677FF] px-4 py-2 text-xs font-semibold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </section>
    );
  }

  return (
    <>
      <SeoHead
        title={`${name} — Founder & CEO Portfolio | MatitanNova`}
        description={heroIntro}
        canonicalPath="/founder"
      />

      {/* Navigation */}
      <div className="no-print border-b border-white/10 bg-[#10182B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#32D5F5] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            MatitanNova Home
          </Link>

          <nav className="flex flex-wrap gap-4 text-xs font-medium text-[#94A3B8]">
            <a href="#about-me" className="hover:text-white">About</a>
            <a href="#education" className="hover:text-white">Education</a>
            <a href="#technical-skills" className="hover:text-white">Skills</a>
            <a href="#professional-journey" className="hover:text-white">Journey</a>
            <a href="#personal-projects" className="hover:text-white">Projects</a>
            <a href="#founder-contact" className="text-[#32D5F5]">Contact</a>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="no-print relative overflow-hidden bg-[#080D19] py-20 sm:py-28">
        <div className="bg-grid-futuristic pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#32D5F5]/25 bg-[#10182B] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#32D5F5]">
                <Sparkles className="h-3.5 w-3.5" />
                {designation}
              </span>

              <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                Hello, I'm{' '}
                <span className="text-gradient">{name}.</span>
              </h1>

              <p className="mt-3 font-display text-lg font-semibold text-white/90 sm:text-2xl">
                {heroSubtitle}
              </p>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
                {heroIntro}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#founder-contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-[#8257FF] px-6 py-3.5 text-sm font-semibold text-white shadow-glow hover:brightness-110"
                >
                  Contact Me
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#10182B] px-5 py-3.5 text-sm font-semibold text-white hover:border-[#32D5F5]/45"
                >
                  <Download className="h-4 w-4 text-[#32D5F5]" />
                  Resume Download
                </button>

                <a
                  href={safeUrl(linkedinUrl) || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#10182B] text-white hover:border-[#2677FF]/60"
                >
                  <Linkedin className="h-5 w-5 text-[#32D5F5]" />
                </a>

                <a
                  href={safeUrl(githubUrl) || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#10182B] text-white hover:border-[#8257FF]/60"
                >
                  <Github className="h-5 w-5 text-[#8257FF]" />
                </a>
              </div>
            </motion.div>

            {/* Founder Profile Image */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-sm rounded-[32px] border border-white/15 bg-[#10182B]/85 p-6 shadow-2xl">
                {!imageFailed && profileImage ? (
                  <img
                    src={profileImage}
                    alt={`${name} - Founder of MatitanNova`}
                    loading="eager"
                    onError={() => setImageFailed(true)}
                    className="aspect-[4/4.4] w-full rounded-2xl object-cover object-center"
                  />
                ) : (
                  <div className="flex aspect-[4/4.4] flex-col items-center justify-center rounded-2xl border border-dashed border-[#32D5F5]/35 bg-[#080D19] p-6 text-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-[#2677FF]/30 via-[#8257FF]/30 to-[#32D5F5]/30 text-[#32D5F5]">
                      <User className="h-12 w-12" />
                    </div>
                    <p className="mt-5 font-display text-lg font-bold text-white">
                      {name}
                    </p>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                      {designation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About and Education */}
      <section
        id="about-me"
        className="no-print border-y border-white/10 bg-[#10182B] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeading
                align="left"
                eyebrow="A · About Me"
                title="Driven by Engineering Craft & Emerging Tech"
              />

              <p className="mt-5 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                {biography || heroIntro}
              </p>
            </div>

            <div id="education" className="lg:col-span-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#8257FF]/20 text-[#8257FF]">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <h2 className="font-display text-2xl font-bold text-white">
                  B · Education
                </h2>
              </div>

              {educationList.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#080D19]/60 p-6 text-xs text-[#94A3B8]">
                  Education records can be added in Admin → Founder Profile.
                </div>
              ) : (
                <div className="space-y-4">
                  {educationList.map((edu, idx) => (
                    <div
                      key={`${edu.degree}-${idx}`}
                      className="rounded-2xl border border-white/10 bg-[#080D19]/80 p-5"
                    >
                      <span className="font-mono text-xs text-[#32D5F5]">
                        {edu.period}
                      </span>
                      <h3 className="mt-1.5 font-display text-base font-bold text-white">
                        {edu.degree}
                      </h3>
                      <p className="text-xs font-medium text-[#2677FF]">
                        {edu.institution}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                        {edu.focus}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Technical Skills */}
      <section
        id="technical-skills"
        className="no-print bg-[#080D19] py-24 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="C · Technical Skills"
            title="Core Engineering & Design Stack"
            description="Synchronized live from the MatitanNova Founder Profile management system."
          />

          {skillCategories.length === 0 ? (
            <p className="mt-10 text-center text-sm text-[#94A3B8]">
              Technical skills can be added from Admin → Founder Profile.
            </p>
          ) : (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {skillCategories.map((cat, idx) => (
                <div
                  key={`${cat.category}-${idx}`}
                  className="rounded-3xl border border-white/10 bg-[#10182B]/75 p-6"
                >
                  <div className="flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-[#32D5F5]" />
                    <h3 className="font-display text-lg font-bold text-white">
                      {cat.category}
                    </h3>
                  </div>

                  <div className="mt-5 space-y-4">
                    {(cat.skills || []).map((skill, skillIdx) => {
                      const level = Math.min(
                        100,
                        Math.max(0, Number(skill.level) || 0)
                      );

                      return (
                        <div key={`${skill.name}-${skillIdx}`}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-white">
                              {skill.name}
                            </span>
                            <span className="font-mono text-[#32D5F5]">
                              {level}%
                            </span>
                          </div>

                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#080D19]">
                            <div
                              style={{ width: `${level}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-[#8257FF]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Professional Journey */}
      <section
        id="professional-journey"
        className="no-print border-y border-white/10 bg-[#10182B] py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-6 flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#2677FF]/20 text-[#32D5F5]">
                  <Briefcase className="h-5 w-5" />
                </span>
                <h2 className="font-display text-2xl font-bold text-white">
                  D · Professional Journey
                </h2>
              </div>

              {experienceList.length === 0 ? (
                <p className="text-sm text-[#94A3B8]">
                  Experience records can be added in Admin → Founder Profile.
                </p>
              ) : (
                <div className="space-y-5">
                  {experienceList.map((item, idx) => (
                    <div
                      key={`${item.title}-${idx}`}
                      className="rounded-3xl border border-white/10 bg-[#080D19]/80 p-6"
                    >
                      <span className="font-mono text-xs text-[#32D5F5]">
                        {item.period}
                      </span>
                      <h3 className="mt-2 font-display text-lg font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm font-medium text-[#2677FF]">
                        {item.organization} · {item.location}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Founder Journey */}
            <div id="founder-journey" className="lg:col-span-5">
              <div className="mb-6 flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#8257FF]/20 text-[#8257FF]">
                  <Compass className="h-5 w-5" />
                </span>
                <h2 className="font-display text-2xl font-bold text-white">
                  F · Founder Journey
                </h2>
              </div>

              <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#080D19] to-[#141838] p-7">
                <h3 className="font-display text-xl font-bold text-white">
                  Building MatitanNova
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">
                  {biography ||
                    'MatitanNova was founded to unite modern software engineering, applied AI systems, and clean user interface design into dependable digital products.'}
                </p>

                <div className="mt-6 border-t border-white/10 pt-5">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#32D5F5] hover:underline"
                  >
                    Read MatitanNova Mission
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Projects */}
      <section
        id="personal-projects"
        className="no-print bg-[#080D19] py-24 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="E · Featured Builds"
            title="Personal & Engineering Projects"
            description="Managed directly from the Admin Founder Profile panel."
          />

          {personalProjects.length === 0 ? (
            <div className="mt-12 rounded-3xl border border-dashed border-white/15 bg-[#10182B]/50 p-12 text-center text-sm text-[#94A3B8]">
              Featured founder projects added via Admin → Founder Profile will appear here automatically.
            </div>
          ) : (
            <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {personalProjects.map((proj, idx) => (
                <article
                  key={`${proj.title}-${idx}`}
                  className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#10182B]/80"
                >
                  <ProjectVisual
                    theme="web"
                    title={proj.title}
                    imageUrl={proj.screenshot}
                  />

                  <div className="flex flex-1 flex-col p-6">
                    <span className="font-mono text-[11px] text-[#32D5F5]">
                      {proj.category}
                    </span>

                    <h3 className="mt-1 font-display text-xl font-bold text-white">
                      {proj.title}
                    </h3>

                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#94A3B8]">
                      {proj.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(proj.technologies || []).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-white/10 bg-[#080D19] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 flex items-center gap-2.5 border-t border-white/10 pt-5">
                      {safeUrl(proj.githubUrl) && (
                        <a
                          href={safeUrl(proj.githubUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#080D19] px-3 py-2.5 text-xs font-semibold text-white"
                        >
                          <Github className="h-3.5 w-3.5" />
                          GitHub
                        </a>
                      )}

                      {safeUrl(proj.liveUrl) && (
                        <a
                          href={safeUrl(proj.liveUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-3 py-2.5 text-xs font-semibold text-white"
                        >
                          Live Demo
                          <ExternalLink className="h-3.5 w-3.5" />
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

      {/* Contact */}
      <section
        id="founder-contact"
        className="no-print border-t border-white/10 bg-[#10182B] py-24 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="G & I · Connect"
            title="GitHub, LinkedIn & Direct Contact"
          />

          <div className="mt-14 grid gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <a
                href={safeUrl(linkedinUrl) || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#080D19] p-5 hover:border-[#2677FF]/50"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2677FF]/15 text-[#32D5F5]">
                    <Linkedin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400">
                      LinkedIn
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-white">
                      View Profile
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#32D5F5]" />
              </a>

              <a
                href={safeUrl(githubUrl) || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#080D19] p-5 hover:border-[#8257FF]/50"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8257FF]/15 text-[#8257FF]">
                    <Github className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400">
                      GitHub
                    </p>
                    <p className="mt-0.5 max-w-[180px] truncate text-xs font-semibold text-white">
                      {githubUrl.replace('https://github.com/', '@')}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#8257FF]" />
              </a>

              <a
                href={`mailto:${email}`}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#080D19] p-5 hover:border-[#32D5F5]/50"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#32D5F5]/15 text-[#32D5F5]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Email
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    {email}
                  </p>
                </div>
              </a>
            </div>

            <div className="lg:col-span-8">
              <EnquiryForm
                source="founder-portfolio"
                defaultService="Technical Consultation / General Enquiry"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Resume Modal */}
      {resumeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm print:static print:bg-white print:p-0"
          onClick={() => setResumeOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${name} Resume`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl sm:p-10 print:max-h-none print:shadow-none"
          >
            <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <h3 className="font-display text-lg font-bold">
                {name} — Resume
              </h3>

              <div className="flex flex-wrap gap-2">
                <a
                  href="/Nilothpol_Koner_ATS_Resume.docx"
                  download="Nilothpol_Koner_ATS_Resume.docx"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .DOCX
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#080D19] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>

                <button
                  type="button"
                  onClick={handleDownloadResume}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .TXT
                </button>

                <button
                  type="button"
                  onClick={() => setResumeOpen(false)}
                  aria-label="Close resume"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-6 text-sm">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="font-display text-2xl font-bold">{FOUNDER_RESUME_DATA.name}</h2>
                <p className="font-semibold text-[#2677FF]">
                  {FOUNDER_RESUME_DATA.subtitle}
                </p>
                <p className="mt-1 break-words text-xs text-slate-600">
                  Email: {FOUNDER_RESUME_DATA.email} | LinkedIn: {FOUNDER_RESUME_DATA.linkedin} | GitHub: {FOUNDER_RESUME_DATA.github}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Professional Summary
                </h4>
                <p className="mt-1.5 leading-relaxed text-slate-700">
                  {FOUNDER_RESUME_DATA.summary}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Technical Skills
                </h4>
                <div className="mt-2 space-y-1.5 text-xs">
                  {FOUNDER_RESUME_DATA.skills.map((s) => (
                    <div key={s.category}>
                      <strong>{s.category}:</strong>{' '}
                      <span className="text-slate-600">{s.items}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Professional Experience
                </h4>
                <div className="mt-2 space-y-2 text-xs">
                  {FOUNDER_RESUME_DATA.experience.map((item) => (
                    <div key={item.title}>
                      <strong>{item.title}</strong> · <span className="text-slate-500">{item.period}</span>
                      <p className="mt-1 text-slate-600">{item.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Selected Projects
                </h4>
                <div className="mt-2 space-y-3 text-xs">
                  {FOUNDER_RESUME_DATA.projects.map((project) => (
                    <div key={project.title}>
                      <strong>{project.title}</strong>
                      <ul className="mt-1 list-disc pl-4 text-slate-600 space-y-0.5">
                        {project.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Education
                </h4>
                <ul className="mt-2 space-y-1 text-xs text-slate-700">
                  {FOUNDER_RESUME_DATA.education.map((edu) => (
                    <li key={edu}>{edu}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
