import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowUp,
  Eye,
  EyeOff,
  FolderKanban,
  Github,
  ExternalLink,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  createAdminProject,
  deleteAdminProject,
  fetchAdminProjects,
  resolveAssetUrl,
  updateAdminProject,
  uploadAdminMultipleImages,
} from '../../lib/api';
import type { ProjectRecord, VisualTheme } from '../../data/projects';

const EMPTY_FORM = {
  _id: '',
  title: '',
  slug: '',
  label: '',
  category: 'Web Application',
  shortDescription: '',
  description: '',
  technologies: [] as string[],
  techInput: '',
  architectureHighlights: [] as string[],
  highlightInput: '',
  thumbnails: [] as string[],
  visualTheme: 'web' as VisualTheme,
  liveUrl: '',
  githubUrl: '',
  status: 'completed' as ProjectRecord['status'],
  isPublished: true,
  isFeatured: false,
  isSample: false,
};

export function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);

  const load = () => {
    setLoading(true);
    fetchAdminProjects({ q: search || undefined })
      .then(setProjects)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [search]);

  const openCreate = () => {
    setError('');
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (proj: ProjectRecord) => {
    setError('');
    const combinedThumbs = Array.from(
      new Set(
        [
          ...(proj.thumbnails || []),
          ...(proj.thumbnail ? [proj.thumbnail] : []),
        ].filter(Boolean),
      ),
    );
    setForm({
      _id: proj._id || '',
      title: proj.title,
      slug: proj.slug,
      label: proj.label || '',
      category: proj.category,
      shortDescription: proj.shortDescription || '',
      description: proj.description || '',
      technologies: proj.technologies || [],
      techInput: '',
      architectureHighlights: proj.architectureHighlights || [],
      highlightInput: '',
      thumbnails: combinedThumbs,
      visualTheme: proj.visualTheme,
      liveUrl: proj.liveUrl || '',
      githubUrl: proj.githubUrl || '',
      status: proj.status,
      isPublished: proj.isPublished,
      isFeatured: proj.isFeatured,
      isSample: proj.isSample,
    });
    setModalOpen(true);
  };

  const handleThumbnailsUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      if (file.size > 2 * 1024 * 1024) {
        setError(`"${file.name}" exceeds the 2MB limit.`);
        return;
      }
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        setError(`"${file.name}" must be PNG, JPG, or WEBP.`);
        return;
      }
    }

    setUploading(true);
    setError('');
    try {
      const urls = await uploadAdminMultipleImages(
        '/api/admin/projects/upload-multiple',
        files,
      );
      setForm((prev) => ({
        ...prev,
        thumbnails: [...prev.thumbnails, ...urls],
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Thumbnail upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addTechTag = () => {
    const val = form.techInput.trim();
    if (!val) return;
    const parts = val
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !form.technologies.includes(s));
    setForm((prev) => ({
      ...prev,
      technologies: [...prev.technologies, ...parts],
      techInput: '',
    }));
  };

  const addHighlight = () => {
    const val = form.highlightInput.trim();
    if (!val) return;
    setForm((prev) => ({
      ...prev,
      architectureHighlights: [...prev.architectureHighlights, val],
      highlightInput: '',
    }));
  };

  const makePrimaryThumb = (idx: number) => {
    setForm((prev) => {
      const next = [...prev.thumbnails];
      const [chosen] = next.splice(idx, 1);
      return { ...prev, thumbnails: [chosen, ...next] };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const pendingTech = form.techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const technologies = Array.from(new Set([...form.technologies, ...pendingTech]));

    const pendingHighlight = form.highlightInput.trim();
    const architectureHighlights = pendingHighlight
      ? [...form.architectureHighlights, pendingHighlight]
      : form.architectureHighlights;

    const payload: Partial<ProjectRecord> = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      label: form.label.trim(),
      category: form.category.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim() || form.shortDescription.trim(),
      technologies,
      architectureHighlights,
      thumbnails: form.thumbnails,
      thumbnail: form.thumbnails[0] || '',
      visualTheme: form.visualTheme,
      liveUrl: form.liveUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      status: form.status,
      isPublished: form.isPublished,
      isFeatured: form.isFeatured,
      isSample: form.isSample,
    };

    try {
      if (form._id) {
        await updateAdminProject(form._id, payload);
      } else {
        await createAdminProject(payload);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed saving project');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Projects Management</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Manage project names, labels, short summaries, architecture highlights, tech stacks,
            links, multiple thumbnails, and visibility toggles.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-4 py-2.5 text-xs font-semibold text-white shadow-glow"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      <div className="mt-6">
        <input
          type="search"
          placeholder="Search projects by title or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm rounded-xl border border-white/10 bg-[#10182B] px-4 py-2.5 text-sm text-white focus:border-[#32D5F5] focus:outline-none"
        />
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-[#94A3B8]">Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-white/15 bg-[#17243A]/60 p-12 text-center">
          <FolderKanban className="mx-auto h-10 w-10 text-[#32D5F5]" />
          <h2 className="mt-3 font-display text-lg font-bold text-white">No Projects Yet</h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Click &quot;Add Project&quot; to publish your first project to MongoDB and the live website.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {projects.map((proj) => {
            const thumbCount = (proj.thumbnails || []).length || (proj.thumbnail ? 1 : 0);
            const cover = proj.thumbnails?.[0] || proj.thumbnail;
            return (
              <div
                key={proj._id || proj.slug}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#17243A] p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] text-[#32D5F5]">
                          {proj.category}
                        </span>
                        {proj.label && (
                          <span className="rounded-full bg-[#8257FF]/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                            {proj.label}
                          </span>
                        )}
                        {proj.isSample && (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                            Sample Showcase
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1 font-display text-lg font-bold text-white">
                        {proj.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {proj.isFeatured && (
                        <span className="rounded-full bg-amber-500/15 p-1.5 text-amber-300" title="Featured">
                          <Star className="h-3.5 w-3.5 fill-current" />
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          proj.isPublished
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {proj.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>

                  {cover && (
                    <div className="relative mt-4">
                      <img
                        src={resolveAssetUrl(cover)}
                        alt={proj.title}
                        className="h-36 w-full rounded-xl border border-white/10 object-cover"
                      />
                      {thumbCount > 1 && (
                        <span className="absolute bottom-2 right-2 rounded-full bg-[#080D19]/85 px-2.5 py-0.5 font-mono text-[10px] text-[#32D5F5]">
                          {thumbCount} thumbnails
                        </span>
                      )}
                    </div>
                  )}

                  <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
                    {proj.shortDescription || proj.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(proj.technologies || []).map((t) => (
                      <span
                        key={t}
                        className="rounded bg-[#080D19] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex gap-3 text-[11px] text-[#32D5F5]">
                    {proj.githubUrl && (
                      <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                        <Github className="h-3 w-3" /> GitHub
                      </a>
                    )}
                    {proj.liveUrl && (
                      <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                        <ExternalLink className="h-3 w-3" /> Live Demo
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-white/10 pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      proj._id &&
                      updateAdminProject(proj._id, { isFeatured: !proj.isFeatured })
                        .then(load)
                        .catch((err) => setError(err instanceof Error ? err.message : 'Update failed'))
                    }
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-amber-300 hover:bg-white/5"
                  >
                    {proj.isFeatured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      proj._id &&
                      updateAdminProject(proj._id, { isPublished: !proj.isPublished })
                        .then(load)
                        .catch((err) => setError(err instanceof Error ? err.message : 'Update failed'))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-slate-200 hover:bg-white/5"
                  >
                    {proj.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {proj.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(proj)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-[#32D5F5] hover:bg-white/5"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      proj._id &&
                      deleteAdminProject(proj._id)
                        .then(load)
                        .catch((err) => setError(err instanceof Error ? err.message : 'Delete failed'))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rich Project Editor Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-[#10182B] p-6 text-white sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold">
                {form._id ? 'Edit Project' : 'Add New Project'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-[#94A3B8]" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-5 text-sm">
              {/* Name, Label, Category, Slug */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-[#94A3B8]">Project Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., NovaFlow AI Workspace"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#94A3B8]">Label</label>
                  <input
                    type="text"
                    placeholder="e.g., Client Build, Open Source, Flagship"
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#94A3B8]">Category *</label>
                  <input
                    type="text"
                    required
                    placeholder="Web Application, AI & ML, SaaS..."
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#94A3B8]">Slug (auto-generated if blank)</label>
                  <input
                    type="text"
                    placeholder="novaflow-ai-workspace"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 font-mono text-xs"
                  />
                </div>
              </div>

              {/* Short Summary & Full Description */}
              <div>
                <label className="text-xs text-[#94A3B8]">Short Summary *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Concise 1-2 sentence summary shown on project cards..."
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
                />
              </div>

              <div>
                <label className="text-xs text-[#94A3B8]">Full Project Description *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detailed technical overview, problem solved, and execution..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
                />
              </div>

              {/* Architecture Highlights */}
              <div className="rounded-2xl border border-white/10 bg-[#080D19] p-4">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#32D5F5]">
                  Architecture Highlights
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    placeholder="Add architecture highlight (e.g., JWT + RBAC middleware)..."
                    value={form.highlightInput}
                    onChange={(e) => setForm({ ...form, highlightInput: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addHighlight();
                      }
                    }}
                    className="flex-1 rounded-xl border border-white/15 bg-[#10182B] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={addHighlight}
                    className="rounded-xl bg-[#2677FF] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
                {form.architectureHighlights.length > 0 && (
                  <ul className="mt-3 space-y-1.5 text-xs">
                    {form.architectureHighlights.map((hl, idx) => (
                      <li
                        key={`${hl}-${idx}`}
                        className="flex items-center justify-between rounded-lg border border-white/10 bg-[#10182B] px-3 py-1.5"
                      >
                        <span>{hl}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              architectureHighlights: prev.architectureHighlights.filter(
                                (_, i) => i !== idx,
                              ),
                            }))
                          }
                          className="text-rose-400 hover:text-rose-300"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Technology Stack & Links */}
              <div className="rounded-2xl border border-white/10 bg-[#080D19] p-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#32D5F5]">
                    Technology Stack &amp; Links
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      placeholder="Add tech (e.g., React, Node.js, MongoDB)..."
                      value={form.techInput}
                      onChange={(e) => setForm({ ...form, techInput: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTechTag();
                        }
                      }}
                      className="flex-1 rounded-xl border border-white/15 bg-[#10182B] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={addTechTag}
                      className="rounded-xl bg-[#2677FF] px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      Add Tech
                    </button>
                  </div>
                  {form.technologies.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {form.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#10182B] px-2.5 py-1 font-mono text-xs text-white"
                        >
                          {tech}
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                technologies: prev.technologies.filter((t) => t !== tech),
                              }))
                            }
                            className="text-[#94A3B8] hover:text-rose-400"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-[#94A3B8]">GitHub Link</label>
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={form.githubUrl}
                      onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#10182B] px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#94A3B8]">Live Demo Link</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={form.liveUrl}
                      onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#10182B] px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Multiple Project Thumbnails */}
              <div className="rounded-2xl border border-white/10 bg-[#080D19] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#32D5F5]">
                      Multiple Project Thumbnails (PNG/JPG/WEBP max 2MB each)
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">
                      Upload multiple images; the first image is used as primary cover.
                    </span>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-4 py-2 text-xs font-semibold text-white">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Thumbnails'}
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleThumbnailsUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.thumbnails.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {form.thumbnails.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="group relative overflow-hidden rounded-xl border border-white/15 bg-[#10182B]"
                      >
                        <img
                          src={resolveAssetUrl(url)}
                          alt={`Thumbnail ${idx + 1}`}
                          className="h-24 w-full object-cover"
                        />
                        <div className="flex items-center justify-between px-2 py-1.5 text-[10px]">
                          <span className="font-mono text-[#32D5F5]">
                            {idx === 0 ? 'Primary' : `#${idx + 1}`}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {idx > 0 && (
                              <button
                                type="button"
                                title="Set as primary thumbnail"
                                onClick={() => makePrimaryThumb(idx)}
                                className="rounded bg-white/10 p-1 text-white hover:bg-[#2677FF]"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              title="Remove thumbnail"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  thumbnails: prev.thumbnails.filter((_, i) => i !== idx),
                                }))
                              }
                              className="rounded bg-rose-500/20 p-1 text-rose-300 hover:bg-rose-600 hover:text-white"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Status & Toggles */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-[#94A3B8]">Project Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as ProjectRecord['status'] })
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
                  >
                    <option value="completed">Completed</option>
                    <option value="in-progress">In Progress</option>
                    <option value="showcase">Showcase</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#94A3B8]">Fallback Visual Theme</label>
                  <select
                    value={form.visualTheme}
                    onChange={(e) =>
                      setForm({ ...form, visualTheme: e.target.value as VisualTheme })
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
                  >
                    <option value="web">Web Platform</option>
                    <option value="ai">AI &amp; ML</option>
                    <option value="saas">SaaS Core</option>
                    <option value="mobile">Mobile App</option>
                    <option value="cloud">Cloud &amp; DevOps</option>
                    <option value="design">UI/UX System</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 rounded-2xl border border-white/10 bg-[#080D19] p-4 text-xs font-medium">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  />
                  Published
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured Project
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isSample}
                    onChange={(e) => setForm({ ...form, isSample: e.target.checked })}
                  />
                  Sample Showcase
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-6 py-2 text-xs font-semibold text-white"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
