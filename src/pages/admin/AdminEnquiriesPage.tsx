import { useEffect, useState } from 'react';
import { Download, Search, Trash2, X } from 'lucide-react';
import { SERVICE_OPTIONS } from '../../../shared/enquirySchema';
import {
  deleteAdminEnquiry,
  fetchAdminEnquiries,
  updateAdminEnquiry,
  type EnquiryRecord,
} from '../../lib/api';

const STATUSES: Array<'All' | EnquiryRecord['status']> = [
  'All',
  'New',
  'Pending',
  'Contacted',
  'In Progress',
  'Completed',
  'Rejected',
];

export function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryRecord['status']>('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<EnquiryRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    fetchAdminEnquiries({
      status: statusFilter,
      service: serviceFilter,
      q: searchQuery || undefined,
    })
      .then(setEnquiries)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed loading enquiries.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [statusFilter, serviceFilter, searchQuery]);

  const handleStatusChange = async (id: string, status: EnquiryRecord['status']) => {
    try {
      const updated = await updateAdminEnquiry(id, { status });
      setEnquiries((prev) => prev.map((e) => (e._id === id ? updated : e)));
      if (selected?._id === id) setSelected(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed updating status.');
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    try {
      const updated = await updateAdminEnquiry(selected._id, { internalNotes: notesDraft });
      setEnquiries((prev) => prev.map((e) => (e._id === selected._id ? updated : e)));
      setSelected(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed saving notes.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminEnquiry(id);
      setEnquiries((prev) => prev.filter((e) => e._id !== id));
      if (selected?._id === id) setSelected(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed deleting enquiry.');
    }
  };

  const exportCsv = () => {
    const headers = [
      'Reference',
      'Client Name',
      'Email',
      'Phone',
      'Company',
      'Service',
      'Budget',
      'Timeline',
      'Status',
      'Submitted At',
      'Description',
    ];
    const escape = (v: string) => `"${String(v || '').replace(/"/g, '""')}"`;
    const rows = enquiries.map((e) =>
      [
        e.referenceId,
        e.name,
        e.email,
        e.phone,
        e.company || '',
        e.service,
        e.budget,
        e.timeline,
        e.status,
        e.createdAt,
        e.description,
      ]
        .map(escape)
        .join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `matitannova-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Client Enquiries</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Search, filter, update pipeline status, add internal notes, or export CSV.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#17243A] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#32D5F5]/45"
        >
          <Download className="h-4 w-4 text-[#32D5F5]" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="search"
            placeholder="Search client, email, ref..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#10182B] py-2.5 pl-10 pr-4 text-xs text-white focus:border-[#32D5F5] focus:outline-none"
          />
        </div>

        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#10182B] px-3.5 py-2.5 text-xs text-white"
        >
          <option value="All">All Services</option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | EnquiryRecord['status'])}
          className="rounded-xl border border-white/10 bg-[#10182B] px-3.5 py-2.5 text-xs text-white"
        >
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              Status: {st}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-[#94A3B8]">Loading enquiries...</p>
      ) : enquiries.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#17243A] p-8 text-center text-sm text-[#94A3B8]">
          No enquiries match your current filters.
        </div>
      ) : (
        <>
          {/* Mobile Cards View */}
          <div className="mt-6 space-y-3 md:hidden">
            {enquiries.map((enq) => (
              <div
                key={enq._id}
                className="rounded-2xl border border-white/10 bg-[#17243A] p-4 space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] text-[#32D5F5]">
                      {enq.referenceId}
                    </span>
                    <p className="font-semibold text-white">{enq.name}</p>
                    <p className="text-[#94A3B8]">{enq.email}</p>
                  </div>
                  <span className="text-[11px] text-[#94A3B8]">
                    {new Date(enq.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-slate-200">
                  <span className="font-medium">{enq.service}</span> · {enq.budget} · {enq.timeline}
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <select
                    value={enq.status}
                    onChange={(e) =>
                      handleStatusChange(enq._id, e.target.value as EnquiryRecord['status'])
                    }
                    className="rounded-lg border border-white/15 bg-[#080D19] px-2.5 py-1.5 text-xs text-white"
                  >
                    {STATUSES.filter((s) => s !== 'All').map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(enq);
                        setNotesDraft(enq.internalNotes || '');
                      }}
                      className="rounded-lg border border-white/15 bg-[#080D19] px-3 py-1.5 font-semibold text-[#32D5F5]"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(enq._id)}
                      aria-label="Delete enquiry"
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Laptop/Desktop Table View */}
          <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-white/10 bg-[#17243A] md:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#94A3B8]">
                  <th className="p-4">Client</th>
                  <th className="p-4">Service</th>
                  <th className="p-4">Budget / Timeline</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {enquiries.map((enq) => (
                  <tr key={enq._id} className="hover:bg-white/[0.02]">
                    <td className="p-4">
                      <span className="font-mono text-[11px] text-[#32D5F5]">
                        {enq.referenceId}
                      </span>
                      <p className="font-semibold text-white">{enq.name}</p>
                      <p className="text-[#94A3B8]">{enq.email}</p>
                    </td>
                    <td className="p-4 text-white">{enq.service}</td>
                    <td className="p-4 text-[#94A3B8]">
                      <span className="block text-white">{enq.budget}</span>
                      <span>{enq.timeline}</span>
                    </td>
                    <td className="p-4 text-[#94A3B8]">
                      {new Date(enq.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          handleStatusChange(enq._id, e.target.value as EnquiryRecord['status'])
                        }
                        className="rounded-lg border border-white/15 bg-[#080D19] px-2.5 py-1.5 text-xs text-white"
                      >
                        {STATUSES.filter((s) => s !== 'All').map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(enq);
                            setNotesDraft(enq.internalNotes || '');
                          }}
                          className="rounded-lg border border-white/15 bg-[#080D19] px-3 py-1.5 font-semibold text-[#32D5F5]"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(enq._id)}
                          aria-label="Delete enquiry"
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#10182B] p-6 text-white"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="font-mono text-xs text-[#32D5F5]">{selected.referenceId}</span>
                <h3 className="font-display text-lg font-bold">{selected.name}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-5 w-5 text-[#94A3B8]" />
              </button>
            </div>

            <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#94A3B8]">Email</dt>
                <dd className="text-white">{selected.email}</dd>
              </div>
              <div>
                <dt className="text-[#94A3B8]">Phone</dt>
                <dd className="text-white">{selected.phone}</dd>
              </div>
              <div>
                <dt className="text-[#94A3B8]">Company</dt>
                <dd className="text-white">{selected.company || '—'}</dd>
              </div>
              <div>
                <dt className="text-[#94A3B8]">Service · Budget · Timeline</dt>
                <dd className="text-white">
                  {selected.service} ({selected.budget}, {selected.timeline})
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#080D19] p-4 text-xs leading-relaxed text-slate-200">
              {selected.description}
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-[#94A3B8]">
                Internal Notes
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080D19] px-3 py-2 text-xs text-white"
              />
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="rounded-xl bg-[#2677FF] px-4 py-2 text-xs font-semibold text-white"
                >
                  Save Internal Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
