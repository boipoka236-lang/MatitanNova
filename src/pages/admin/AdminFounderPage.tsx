import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, ExternalLink, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  fetchAdminSettings,
  resolveAssetUrl,
  updateAdminSettings,
  uploadAdminImage,
  type SiteSettingsRecord,
} from '../../lib/api';
import { invalidateSiteSettingsCache } from '../../hooks/useSiteData';

export function AdminFounderPage() {
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminSettings()
      .then(setSettings)
      .catch((e) => setError(e.message));
  }, []);

  if (!settings) return <p className="text-sm text-[#94A3B8]">Loading founder profile...</p>;

  const founder = settings.founderProfile;

  const updateFounder = (patch: Partial<SiteSettingsRecord['founderProfile']>) => {
    setSettings({
      ...settings,
      founderProfile: { ...founder, ...patch },
    });
  };

  const handlePortraitUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadAdminImage('/api/admin/settings/upload', file);
      updateFounder({ profilePicture: url });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      const updated = await updateAdminSettings({ founderProfile: founder });
      setSettings(updated);
      invalidateSiteSettingsCache();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed saving founder profile');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2 text-xs text-white';

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Founder Profile Management
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Manage Nilothpol Koner&apos;s biography, portrait, education, skills, experience,
            and featured projects on /founder.
          </p>
        </div>
        <Link
          to="/founder"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#17243A] px-4 py-2 text-xs font-semibold text-[#32D5F5]"
        >
          Preview /founder
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <form onSubmit={handleSave} className="mt-8 space-y-6">
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}
        {saved && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
            <Check className="h-4 w-4" />
            Founder profile published to MongoDB.
          </div>
        )}

        {/* Basic Info & Portrait */}
        <div className="grid gap-5 rounded-3xl border border-white/10 bg-[#17243A] p-6 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#94A3B8]">Founder Name</label>
            <input
              type="text"
              value={founder.name}
              onChange={(e) => updateFounder({ name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">Designation</label>
            <input
              type="text"
              value={founder.designation}
              onChange={(e) => updateFounder({ designation: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Hero Subtitle</label>
            <input
              type="text"
              value={founder.heroSubtitle}
              onChange={(e) => updateFounder({ heroSubtitle: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Hero Intro</label>
            <textarea
              rows={2}
              value={founder.heroIntro}
              onChange={(e) => updateFounder({ heroIntro: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Biography</label>
            <textarea
              rows={3}
              value={founder.biography}
              onChange={(e) => updateFounder({ biography: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Resume Summary</label>
            <textarea
              rows={2}
              value={founder.resumeSummary}
              onChange={(e) => updateFounder({ resumeSummary: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Profile Picture</label>
            <div className="mt-1.5 flex flex-wrap items-center gap-4">
              {founder.profilePicture && (
                <img
                  src={resolveAssetUrl(founder.profilePicture)}
                  alt="Founder portrait"
                  className="h-16 w-16 rounded-xl border border-white/15 object-cover"
                />
              )}
              <input
                type="text"
                placeholder="/uploads/... or https://..."
                value={founder.profilePicture}
                onChange={(e) => updateFounder({ profilePicture: e.target.value })}
                className="flex-1 rounded-xl border border-white/15 bg-[#080D19] px-3 py-2 text-xs text-white"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2677FF] px-4 py-2 text-xs font-semibold text-white">
                <Upload className="h-3.5 w-3.5" />
                Upload Portrait
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePortraitUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">LinkedIn URL</label>
            <input
              type="url"
              value={founder.socialLinks.linkedin}
              onChange={(e) =>
                updateFounder({
                  socialLinks: { ...founder.socialLinks, linkedin: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">GitHub URL</label>
            <input
              type="url"
              value={founder.socialLinks.github}
              onChange={(e) =>
                updateFounder({
                  socialLinks: { ...founder.socialLinks, github: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
        </div>

        {/* Education Editor */}
        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">Education</h2>
            <button
              type="button"
              onClick={() =>
                updateFounder({
                  education: [
                    ...(founder.education || []),
                    { degree: '', institution: '', period: '', focus: '' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-[#2677FF] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Education
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {(founder.education || []).map((edu, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-2xl border border-white/10 bg-[#080D19] p-4 sm:grid-cols-3"
              >
                <input
                  placeholder="Degree / Program"
                  value={edu.degree}
                  onChange={(e) => {
                    const next = [...founder.education];
                    next[idx] = { ...edu, degree: e.target.value };
                    updateFounder({ education: next });
                  }}
                  className={inputCls}
                />
                <input
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...founder.education];
                    next[idx] = { ...edu, institution: e.target.value };
                    updateFounder({ education: next });
                  }}
                  className={inputCls}
                />
                <div className="flex items-center gap-2">
                  <input
                    placeholder="Years / Period"
                    value={edu.period}
                    onChange={(e) => {
                      const next = [...founder.education];
                      next[idx] = { ...edu, period: e.target.value };
                      updateFounder({ education: next });
                    }}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateFounder({
                        education: founder.education.filter((_, i) => i !== idx),
                      })
                    }
                    className="mt-1 rounded-lg p-2 text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Focus / Highlights"
                  value={edu.focus}
                  onChange={(e) => {
                    const next = [...founder.education];
                    next[idx] = { ...edu, focus: e.target.value };
                    updateFounder({ education: next });
                  }}
                  className={`${inputCls} sm:col-span-3`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Experience Editor */}
        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">Experience</h2>
            <button
              type="button"
              onClick={() =>
                updateFounder({
                  experience: [
                    ...(founder.experience || []),
                    { title: '', organization: '', period: '', location: '', summary: '' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-[#2677FF] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Experience
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {(founder.experience || []).map((exp, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-2xl border border-white/10 bg-[#080D19] p-4 sm:grid-cols-2"
              >
                <input
                  placeholder="Role / Title"
                  value={exp.title}
                  onChange={(e) => {
                    const next = [...founder.experience];
                    next[idx] = { ...exp, title: e.target.value };
                    updateFounder({ experience: next });
                  }}
                  className={inputCls}
                />
                <input
                  placeholder="Organization"
                  value={exp.organization}
                  onChange={(e) => {
                    const next = [...founder.experience];
                    next[idx] = { ...exp, organization: e.target.value };
                    updateFounder({ experience: next });
                  }}
                  className={inputCls}
                />
                <input
                  placeholder="Period"
                  value={exp.period}
                  onChange={(e) => {
                    const next = [...founder.experience];
                    next[idx] = { ...exp, period: e.target.value };
                    updateFounder({ experience: next });
                  }}
                  className={inputCls}
                />
                <div className="flex items-center gap-2">
                  <input
                    placeholder="Location"
                    value={exp.location}
                    onChange={(e) => {
                      const next = [...founder.experience];
                      next[idx] = { ...exp, location: e.target.value };
                      updateFounder({ experience: next });
                    }}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateFounder({
                        experience: founder.experience.filter((_, i) => i !== idx),
                      })
                    }
                    className="mt-1 rounded-lg p-2 text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Summary"
                  value={exp.summary}
                  onChange={(e) => {
                    const next = [...founder.experience];
                    next[idx] = { ...exp, summary: e.target.value };
                    updateFounder({ experience: next });
                  }}
                  className={`${inputCls} sm:col-span-2`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Technical Skills Editor */}
        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <h2 className="font-display text-base font-bold text-white">
            Technical Skills &amp; Proficiency
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {(founder.technicalSkills || []).map((cat, cIdx) => (
              <div
                key={cat.category}
                className="rounded-2xl border border-white/10 bg-[#080D19] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[#32D5F5]">
                    {cat.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...founder.technicalSkills];
                      next[cIdx] = {
                        ...cat,
                        skills: [...cat.skills, { name: 'New Skill', level: 80 }],
                      };
                      updateFounder({ technicalSkills: next });
                    }}
                    className="text-xs text-[#32D5F5] hover:underline"
                  >
                    + Skill
                  </button>
                </div>
                {cat.skills.map((skill, sIdx) => (
                  <div key={sIdx} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <input
                        value={skill.name}
                        onChange={(e) => {
                          const next = [...founder.technicalSkills];
                          const skills = [...cat.skills];
                          skills[sIdx] = { ...skill, name: e.target.value };
                          next[cIdx] = { ...cat, skills };
                          updateFounder({ technicalSkills: next });
                        }}
                        className="flex-1 rounded-lg border border-white/15 bg-[#10182B] px-2.5 py-1 text-xs text-white"
                      />
                      <span className="font-mono text-xs text-[#32D5F5]">{skill.level}%</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...founder.technicalSkills];
                          next[cIdx] = {
                            ...cat,
                            skills: cat.skills.filter((_, i) => i !== sIdx),
                          };
                          updateFounder({ technicalSkills: next });
                        }}
                        className="text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={skill.level}
                      onChange={(e) => {
                        const next = [...founder.technicalSkills];
                        const skills = [...cat.skills];
                        skills[sIdx] = { ...skill, level: Number(e.target.value) };
                        next[cIdx] = { ...cat, skills };
                        updateFounder({ technicalSkills: next });
                      }}
                      className="h-1.5 w-full accent-[#32D5F5]"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Featured Founder Projects */}
        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">
              Featured Personal Projects (/founder)
            </h2>
            <button
              type="button"
              onClick={() =>
                updateFounder({
                  featuredProjects: [
                    ...(founder.featuredProjects || []),
                    {
                      title: '',
                      category: 'Engineering',
                      description: '',
                      technologies: [],
                      screenshot: '',
                      githubUrl: '',
                      liveUrl: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-[#2677FF] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Featured Build
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {(founder.featuredProjects || []).map((proj, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-2xl border border-white/10 bg-[#080D19] p-4 sm:grid-cols-2"
              >
                <input
                  placeholder="Project Title"
                  value={proj.title}
                  onChange={(e) => {
                    const next = [...founder.featuredProjects];
                    next[idx] = { ...proj, title: e.target.value };
                    updateFounder({ featuredProjects: next });
                  }}
                  className={inputCls}
                />
                <div className="flex items-center gap-2">
                  <input
                    placeholder="Category"
                    value={proj.category}
                    onChange={(e) => {
                      const next = [...founder.featuredProjects];
                      next[idx] = { ...proj, category: e.target.value };
                      updateFounder({ featuredProjects: next });
                    }}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateFounder({
                        featuredProjects: founder.featuredProjects.filter((_, i) => i !== idx),
                      })
                    }
                    className="mt-1 rounded-lg p-2 text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Description"
                  value={proj.description}
                  onChange={(e) => {
                    const next = [...founder.featuredProjects];
                    next[idx] = { ...proj, description: e.target.value };
                    updateFounder({ featuredProjects: next });
                  }}
                  className={`${inputCls} sm:col-span-2`}
                />
                <input
                  placeholder="Technologies (comma-separated)"
                  value={(proj.technologies || []).join(', ')}
                  onChange={(e) => {
                    const next = [...founder.featuredProjects];
                    next[idx] = {
                      ...proj,
                      technologies: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    updateFounder({ featuredProjects: next });
                  }}
                  className={`${inputCls} sm:col-span-2`}
                />
                <input
                  placeholder="GitHub URL"
                  value={proj.githubUrl}
                  onChange={(e) => {
                    const next = [...founder.featuredProjects];
                    next[idx] = { ...proj, githubUrl: e.target.value };
                    updateFounder({ featuredProjects: next });
                  }}
                  className={inputCls}
                />
                <input
                  placeholder="Live Demo URL"
                  value={proj.liveUrl}
                  onChange={(e) => {
                    const next = [...founder.featuredProjects];
                    next[idx] = { ...proj, liveUrl: e.target.value };
                    updateFounder({ featuredProjects: next });
                  }}
                  className={inputCls}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-6 py-3 text-sm font-semibold text-white"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save &amp; Publish Founder Profile
          </button>
        </div>
      </form>
    </div>
  );
}
