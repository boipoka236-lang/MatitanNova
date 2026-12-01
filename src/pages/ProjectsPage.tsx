import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  Github,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { ProjectRecord } from '../data/projects';
import { fetchProjectBySlug, fetchPublicProjects, resolveAssetUrl } from '../lib/api';
import { SeoHead } from '../components/common/SeoHead';
import { SectionHeading } from '../components/common/SectionHeading';
import { ProjectVisual } from '../components/common/ProjectVisual';

export function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    fetchPublicProjects()
      .then(setProjects)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load projects.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  const filtered = projects.filter((p) => {
    const matchesCat = category === 'All' || p.category === category;
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.shortDescription || '').toLowerCase().includes(q) ||
      (p.label || '').toLowerCase().includes(q) ||
      (p.technologies || []).some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesQ;
  });

  return (
    <>
      <SeoHead
        title="Projects — MatitanNova"
        description="Explore published software platforms, AI systems, and web applications engineered by MatitanNova."
        canonicalPath="/projects"
      />

      <section className="relative bg-[#080D19] py-20 sm:py-28">
        <div className="bg-grid-futuristic pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Portfolio"
            title="Published Projects & Architecture"
            description="Every project below is fetched live from the MatitanNova backend and managed via the Admin Control Panel."
          />

          {/* Interactive Search & Category Filter */}
          <div className="mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, label, or stack..."
                className="w-full rounded-xl border border-white/10 bg-[#10182B] py-2.5 pl-10 pr-4 text-xs text-white placeholder:text-slate-500 focus:border-[#32D5F5] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    category === cat
                      ? 'bg-gradient-to-r from-[#2677FF] to-[#8257FF] text-white'
                      : 'border border-white/10 bg-[#10182B] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
              <p>{error}</p>
              <button
                type="button"
                onClick={load}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2677FF] px-4 py-2 text-xs font-semibold text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-3xl border border-white/10 bg-[#10182B]/60"
                />
              ))}
            </div>
          ) : !error && filtered.length === 0 ? (
            <div className="mt-14 rounded-3xl border border-dashed border-white/15 bg-[#10182B]/50 p-14 text-center">
              <FolderKanban className="mx-auto h-10 w-10 text-[#32D5F5]" />
              <h2 className="mt-4 font-display text-xl font-bold text-white">
                No Published Projects Found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#94A3B8]">
                {projects.length === 0
                  ? 'Publish your first project from the Admin Control Panel (/admin/projects) and it will appear here automatically.'
                  : 'Try adjusting your search query or category filter.'}
              </p>
            </div>
          ) : (
            <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project) => (
                <article
                  key={project._id || project.slug}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#10182B]/80 transition-all hover:-translate-y-1 hover:border-[#32D5F5]/45 hover:shadow-glow"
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
                    <h2 className="font-display text-xl font-bold text-white">
                      {project.title}
                    </h2>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#94A3B8]">
                      {project.shortDescription || project.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {(project.technologies || []).map((t) => (
                        <span
                          key={t}
                          className="rounded-lg border border-white/10 bg-[#080D19]/80 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 flex items-center gap-2.5 border-t border-white/10 pt-5">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-4 py-2.5 text-xs font-semibold text-white"
                      >
                        View Project
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 text-xs font-semibold text-white hover:border-[#32D5F5]/45"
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
    </>
  );
}

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchProjectBySlug(slug)
      .then((remote) => {
        setProject(remote);
        const allImgs = [
          ...(remote.thumbnails || []),
          ...(remote.thumbnail ? [remote.thumbnail] : []),
          ...(remote.gallery || []),
        ].filter(Boolean);
        setActiveImage(allImgs[0] || '');
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Project not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-[#080D19] text-sm text-[#94A3B8]">
        Loading project details from backend...
      </section>
    );
  }

  if (error || !project) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-[#080D19] px-4 text-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Project Not Found</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">{error || 'Project unavailable.'}</p>
          <Link
            to="/projects"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2677FF] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Projects
          </Link>
        </div>
      </section>
    );
  }

  const allThumbnails = Array.from(
    new Set(
      [
        ...(project.thumbnails || []),
        ...(project.thumbnail ? [project.thumbnail] : []),
        ...(project.gallery || []),
      ].filter(Boolean),
    ),
  );

  return (
    <>
      <SeoHead
        title={`${project.title} — MatitanNova`}
        description={project.shortDescription || project.description}
        canonicalPath={`/projects/${project.slug}`}
      />

      <section className="bg-[#080D19] py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#32D5F5] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Projects
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/15 bg-[#10182B] px-3 py-1 text-xs font-semibold text-[#32D5F5]">
              {project.category}
            </span>
            {project.label && (
              <span className="rounded-full border border-[#8257FF]/40 bg-[#8257FF]/10 px-3 py-1 text-xs font-semibold text-violet-200">
                {project.label}
              </span>
            )}
            {project.isSample && (
              <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                Sample Showcase
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-5xl">
            {project.title}
          </h1>
          {project.shortDescription && (
            <p className="mt-3 text-base font-medium text-[#32D5F5]">
              {project.shortDescription}
            </p>
          )}
          <p className="mt-4 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
            {project.description}
          </p>

          <div className="mt-8 overflow-hidden rounded-3xl border border-white/15">
            <ProjectVisual
              theme={project.visualTheme}
              title={project.title}
              imageUrl={activeImage}
              interactive={false}
            />
          </div>

          {allThumbnails.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {allThumbnails.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`overflow-hidden rounded-xl border-2 transition-all ${
                    activeImage === img
                      ? 'border-[#32D5F5] scale-105'
                      : 'border-white/10 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveAssetUrl(img)}
                    alt={`${project.title} thumbnail ${i + 1}`}
                    className="h-16 w-24 object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-[#10182B]/80 p-7">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#32D5F5]">
                Architecture Highlights
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-200">
                {(project.architectureHighlights?.length
                  ? project.architectureHighlights
                  : [project.shortDescription || project.description]
                ).map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#32D5F5]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#10182B]/80 p-7">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#32D5F5]">
                Technology Stack &amp; Links
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {(project.technologies || []).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/10 bg-[#080D19] px-3 py-1.5 font-mono text-xs text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    Live Demo
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#080D19] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <Github className="h-3.5 w-3.5" />
                    GitHub Repository
                  </a>
                )}
                <Link
                  to="/get-a-quote"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#32D5F5]/40 px-5 py-2.5 text-xs font-semibold text-[#32D5F5]"
                >
                  Discuss Similar Build
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
