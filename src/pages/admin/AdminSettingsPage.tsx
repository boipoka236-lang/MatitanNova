import { useEffect, useState, type FormEvent } from 'react';
import { Check, Loader2 } from 'lucide-react';
import {
  fetchAdminSettings,
  updateAdminSettings,
  type SiteSettingsRecord,
} from '../../lib/api';
import { invalidateSiteSettingsCache } from '../../hooks/useSiteData';

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminSettings()
      .then(setSettings)
      .catch((err) => setError(err.message));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const updated = await updateAdminSettings({
        companyName: settings.companyName,
        officialDomain: settings.officialDomain,
        companyEmail: settings.companyEmail,
        companyDescription: settings.companyDescription,
        wordmarkSettings: settings.wordmarkSettings,
        contactDetails: settings.contactDetails,
        socialLinks: settings.socialLinks,
        seoSettings: settings.seoSettings,
      });
      setSettings(updated);
      invalidateSiteSettingsCache();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return <p className="text-sm text-[#94A3B8]">Loading company settings...</p>;
  }

  const inputCls =
    'mt-1 w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 text-sm text-white';

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white">Company Settings</h1>
      <p className="mt-1 text-sm text-[#94A3B8]">
        Super Admin configuration for brand identity, official email channels, social links, and SEO defaults.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
            {error}
          </div>
        )}
        {saved && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
            <Check className="h-4 w-4" />
            Company settings saved to MongoDB.
          </div>
        )}

        <div className="grid gap-5 rounded-3xl border border-white/10 bg-[#17243A] p-6 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#94A3B8]">Company Name</label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">Official Domain</label>
            <input
              type="text"
              value={settings.officialDomain}
              onChange={(e) => setSettings({ ...settings, officialDomain: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">
              Official Public Email (Configurable)
            </label>
            <input
              type="email"
              value={settings.companyEmail}
              onChange={(e) => setSettings({ ...settings, companyEmail: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">Contact Number</label>
            <input
              type="text"
              value={settings.contactDetails.phone}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contactDetails: { ...settings.contactDetails, phone: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Business Address / Presence</label>
            <input
              type="text"
              value={settings.contactDetails.address}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contactDetails: { ...settings.contactDetails, address: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#94A3B8]">Company Description</label>
            <textarea
              rows={2}
              value={settings.companyDescription}
              onChange={(e) =>
                setSettings({ ...settings, companyDescription: e.target.value })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">Wordmark Tagline</label>
            <input
              type="text"
              value={settings.wordmarkSettings.tagline}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  wordmarkSettings: {
                    ...settings.wordmarkSettings,
                    tagline: e.target.value,
                  },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">LinkedIn URL</label>
            <input
              type="url"
              value={settings.socialLinks.linkedin}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <h2 className="font-display text-base font-bold text-white">SEO Defaults</h2>
          <div>
            <label className="text-xs text-[#94A3B8]">Default Title</label>
            <input
              type="text"
              value={settings.seoSettings.defaultTitle}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seoSettings: { ...settings.seoSettings, defaultTitle: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">Default Meta Description</label>
            <textarea
              rows={2}
              value={settings.seoSettings.defaultDescription}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seoSettings: {
                    ...settings.seoSettings,
                    defaultDescription: e.target.value,
                  },
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-[#94A3B8]">Analytics ID (Optional)</label>
            <input
              type="text"
              placeholder="G-XXXXXXXXXX"
              value={settings.seoSettings.analyticsId}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seoSettings: { ...settings.seoSettings, analyticsId: e.target.value },
                })
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-6 py-3 text-sm font-semibold text-white"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Company Settings
          </button>
        </div>
      </form>
    </div>
  );
}
