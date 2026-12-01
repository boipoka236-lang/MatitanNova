import { useCallback, useEffect, useState } from 'react';
import { fetchPublicSettings, type SiteSettingsRecord } from '../lib/api';

let cachedSettings: SiteSettingsRecord | null = null;
let inflightPromise: Promise<SiteSettingsRecord> | null = null;

export function invalidateSiteSettingsCache() {
  cachedSettings = null;
  inflightPromise = null;
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(cachedSettings);
  const [loading, setLoading] = useState(!cachedSettings);
  const [error, setError] = useState('');

  const load = useCallback((force = false) => {
    if (force) {
      cachedSettings = null;
      inflightPromise = null;
    }
    if (cachedSettings) {
      setSettings(cachedSettings);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    if (!inflightPromise) {
      inflightPromise = fetchPublicSettings();
    }
    inflightPromise
      .then((res) => {
        cachedSettings = res;
        setSettings(res);
      })
      .catch((err) => {
        inflightPromise = null;
        setError(err instanceof Error ? err.message : 'Failed loading site configuration.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { settings, loading, error, reload: () => load(true) };
}
