import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  createAdminService,
  deleteAdminService,
  fetchAdminServices,
  resolveAssetUrl,
  updateAdminService,
  uploadAdminImage,
} from '../../lib/api';
import type { ServiceDetail } from '../../data/company';

const EMPTY_SERVICE = {
  _id: '',
  name: '',
  slug: '',
  tagline: '',
  description: '',
  featuresInput: '',
  imageUrl: '',
  isActive: true,
};

export function AdminServicesPage() {
  const [services, setServices] = useState<ServiceDetail[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    fetchAdminServices()
      .then(setServices)
      .catch((e) => setError(e.message));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm(EMPTY_SERVICE);
    setModalOpen(true);
  };

  const openEdit = (srv: ServiceDetail) => {
    setForm({
      _id: srv._id || '',
      name: srv.name,
      slug: srv.slug,
      tagline: srv.tagline || '',
      description: srv.description,
      featuresInput: srv.features.join('\n'),
      imageUrl: srv.imageUrl || '',
      isActive: srv.isActive,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadAdminImage('/api/admin/services/upload', file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const payload: Partial<ServiceDetail> = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      features: form.featuresInput
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean),
      imageUrl: form.imageUrl.trim(),
      isActive: form.isActive,
    };

    try {
      if (form._id) {
        await updateAdminService(form._id, payload);
      } else {
        await createAdminService(payload);
      }
      setModalOpen(false);
      setNotice('Service saved.');
      load();
      setTimeout(() => setNotice(''), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed saving service');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Services Management</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Add, edit, delete, upload visuals, and enable or disable MatitanNova services.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-4 py-2.5 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Add Service
        </button>
      </div>

      {notice && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
          <Check className="h-4 w-4" />
          {notice}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {services.map((srv) => (
          <div
            key={srv._id || srv.slug}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#17243A] p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">{srv.name}</h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                    srv.isActive
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {srv.isActive ? 'Active' : 'Disabled'}
                </span>
              </div>
              {srv.imageUrl && (
                <img
                  src={resolveAssetUrl(srv.imageUrl)}
                  alt={srv.name}
                  className="mt-3 h-28 w-full rounded-xl object-cover border border-white/10"
                />
              )}
              <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{srv.description}</p>
              <ul className="mt-3 space-y-1 text-xs text-slate-300">
                {srv.features.map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-white/10 pt-4 text-xs">
              <button
                type="button"
                onClick={() =>
                  srv._id &&
                  updateAdminService(srv._id, { isActive: !srv.isActive })
                    .then(load)
                    .catch((err) => setError(err instanceof Error ? err.message : 'Update failed'))
                }
                className="rounded-lg border border-white/15 px-3 py-1.5 text-slate-200"
              >
                {srv.isActive ? 'Disable' : 'Enable'}
              </button>
              <button
                type="button"
                onClick={() => openEdit(srv)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#2677FF] px-3 py-1.5 font-semibold text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() =>
                  srv._id &&
                  deleteAdminService(srv._id)
                    .then(load)
                    .catch((err) => setError(err instanceof Error ? err.message : 'Delete failed'))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/15 bg-[#10182B] p-6 text-white"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold">
                {form._id ? `Edit ${form.name}` : 'Add Service'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-[#94A3B8]" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3.5 text-sm">
              <input
                type="text"
                required
                placeholder="Service Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
              />
              <input
                type="text"
                placeholder="Tagline"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
              />
              <textarea
                rows={3}
                required
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5"
              />
              <textarea
                rows={4}
                placeholder="Features (one per line)"
                value={form.featuresInput}
                onChange={(e) => setForm({ ...form, featuresInput: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 text-xs"
              />

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Service image URL"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="flex-1 rounded-xl border border-white/15 bg-[#080D19] px-3 py-2 text-xs"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2677FF] px-3 py-2 text-xs font-semibold text-white">
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Active (visible on public website)
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2677FF] px-5 py-2 text-xs font-semibold text-white"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
