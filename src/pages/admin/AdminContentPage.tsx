import { useEffect, useState, type FormEvent } from 'react';
import { Check, Eye, Loader2 } from 'lucide-react';
import {
  fetchAdminSettings,
  updateAdminSettings,
  type SiteSettingsRecord,
} from '../../lib/api';
import { invalidateSiteSettingsCache } from '../../hooks/useSiteData';

export function AdminContentPage() {
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminSettings()
      .then(setSettings)
      .catch((e) => setError(e.message));
  }, []);

  if (!settings) return <p className="text-sm text-[#94A3B8]">Loading CMS content...</p>;

  const cms = settings.homepageContent;

  const updateCms = (patch: Partial<SiteSettingsRecord['homepageContent']>) => {
    setSettings({
      ...settings,
      homepageContent: { ...cms, ...patch },
    });
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    setError('');
    try {
      const updated = await updateAdminSettings({
        homepageContent: { ...cms, isPublished: true, draft: null },
      });
      setSettings(updated);
      invalidateSiteSettingsCache();
      setNotice('Website content published live.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed publishing CMS content');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setNotice('');
    try {
      const updated = await updateAdminSettings({
        homepageContent: { ...cms, draft: { ...cms, savedAt: new Date().toISOString() } },
      });
      setSettings(updated);
      setNotice('Draft saved without modifying live copy.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 text-sm text-white';

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Website Content Management (CMS)
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Manage homepage copy, company intro, services section title, CTA, and footer details.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPreviewMode((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#17243A] px-4 py-2 text-xs font-semibold text-[#32D5F5]"
        >
          <Eye className="h-3.5 w-3.5" />
          {previewMode ? 'Close Preview' : 'Preview Live Copy'}
        </button>
      </div>

      {previewMode && (
        <div className="mt-6 rounded-3xl border border-[#32D5F5]/40 bg-[#080D19] p-8">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#32D5F5]">
            Live Preview
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">{cms.heroHeadline}</h2>
          <p className="mt-2 max-w-2xl text-sm text-[#94A3B8]">{cms.heroDescription}</p>
          <p className="mt-2 font-mono text-xs text-[#32D5F5]">{cms.heroPillars}</p>
          <div className="mt-6 border-t border-white/10 pt-4">
            <h3 className="font-display text-lg font-bold text-white">{cms.ctaHeadline}</h3>
            <p className="mt-1 text-xs text-[#94A3B8]">{cms.ctaDescription}</p>
          </div>
        </div>
      )}

      <form onSubmit={handlePublish} className="mt-8 space-y-6">
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}
        {notice && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
            <Check className="h-4 w-4" />
            {notice}
          </div>
        )}

        <div className="grid gap-5 rounded-3xl border border-white/10 bg-[#17243A] p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Homepage Hero Headline</label>
            <input
              type="text"
              value={cms.heroHeadline}
              onChange={(e) => updateCms({ heroHeadline: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Homepage Hero Description</label>
            <textarea
              rows={2}
              value={cms.heroDescription}
              onChange={(e) => updateCms({ heroDescription: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">Hero Pillars Line</label>
            <input
              type="text"
              value={cms.heroPillars}
              onChange={(e) => updateCms({ heroPillars: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">Services Section Heading</label>
            <input
              type="text"
              value={cms.servicesSectionTitle}
              onChange={(e) => updateCms({ servicesSectionTitle: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">Company Intro Heading</label>
            <input
              type="text"
              value={cms.introHeading}
              onChange={(e) => updateCms({ introHeading: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">About Page Mission</label>
            <input
              type="text"
              value={cms.aboutPageMission}
              onChange={(e) => updateCms({ aboutPageMission: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Company Intro Description</label>
            <textarea
              rows={2}
              value={cms.introDescription}
              onChange={(e) => updateCms({ introDescription: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">CTA Headline</label>
            <input
              type="text"
              value={cms.ctaHeadline}
              onChange={(e) => updateCms({ ctaHeadline: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">CTA Button Text</label>
            <input
              type="text"
              value={cms.ctaButtonText}
              onChange={(e) => updateCms({ ctaButtonText: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Footer Description</label>
            <textarea
              rows={2}
              value={cms.footerDescription}
              onChange={(e) => updateCms({ footerDescription: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveDraft}
            className="rounded-xl border border-white/15 bg-[#17243A] px-5 py-3 text-sm font-semibold text-white"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-6 py-3 text-sm font-semibold text-white"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Publish Changes
          </button>
        </div>
      </form>
    </div>
  );
}
