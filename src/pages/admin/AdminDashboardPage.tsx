import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  Clock,
  FolderKanban,
  Globe,
  Layers,
  MessageSquareText,
  Plus,
  Users,
} from 'lucide-react';
import { fetchDashboardStats, type DashboardStatsResponse } from '../../lib/api';

export function AdminDashboardPage() {
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats()
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load dashboard metrics.'));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
        {error}
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-[#94A3B8]">Loading MongoDB dashboard metrics...</p>;
  }

  const statCards = [
    { label: 'Total Projects', value: data.stats.totalProjects, icon: FolderKanban, color: 'text-[#2677FF]' },
    { label: 'Published Projects', value: data.stats.publishedProjects, icon: Globe, color: 'text-[#32D5F5]' },
    { label: 'Total Client Enquiries', value: data.stats.totalEnquiries, icon: MessageSquareText, color: 'text-[#8257FF]' },
    { label: 'Pending Enquiries', value: data.stats.pendingEnquiries, icon: Clock, color: 'text-amber-300' },
    { label: 'Active Services', value: data.stats.activeServices, icon: Layers, color: 'text-emerald-300' },
    { label: 'Total Admin Users', value: data.stats.totalAdminUsers, icon: Users, color: 'text-cyan-300' },
  ];

  const maxEnquiry = Math.max(1, ...data.charts.enquiryStatus.map((d) => d.count));
  const maxCategory = Math.max(1, ...data.charts.projectCategories.map((d) => d.count));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            MatitanNova Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Live metrics aggregated directly from MongoDB.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            New Project
          </Link>
          <Link
            to="/admin/enquiries"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#17243A] px-4 py-2 text-xs font-semibold text-white hover:border-[#32D5F5]/40"
          >
            Review Enquiries
          </Link>
          <Link
            to="/admin/content"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#17243A] px-4 py-2 text-xs font-semibold text-white hover:border-[#32D5F5]/40"
          >
            Edit Website CMS
          </Link>
        </div>
      </div>

      {/* 6 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/10 bg-[#17243A] p-6 transition-colors hover:border-[#32D5F5]/30"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#94A3B8]">{card.label}</span>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-white">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Interactive Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <h2 className="font-display text-base font-bold text-white">Enquiry Status Chart</h2>
          <div className="mt-5 space-y-3.5">
            {data.charts.enquiryStatus.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">No enquiry records yet.</p>
            ) : (
              data.charts.enquiryStatus.map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-white">{item.label}</span>
                    <span className="font-mono text-[#32D5F5]">{item.count}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#080D19]">
                    <div
                      style={{ width: `${(item.count / maxEnquiry) * 100}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#2677FF] to-[#32D5F5]"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <h2 className="font-display text-base font-bold text-white">Project Category Chart</h2>
          <div className="mt-5 space-y-3.5">
            {data.charts.projectCategories.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">No projects created yet.</p>
            ) : (
              data.charts.projectCategories.map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-white">{item.label}</span>
                    <span className="font-mono text-[#8257FF]">{item.count}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#080D19]">
                    <div
                      style={{ width: `${(item.count / maxCategory) * 100}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#8257FF] to-[#32D5F5]"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Enquiries, Recent Projects & Activity Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">Recent Enquiries</h2>
            <Link to="/admin/enquiries" className="text-xs text-[#32D5F5] hover:underline">
              View All →
            </Link>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p className="mt-4 text-xs text-[#94A3B8]">No client enquiries yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.recentEnquiries.map((enq) => (
                <div
                  key={enq._id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080D19]/70 px-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-mono text-[#32D5F5]">{enq.referenceId}</span>{' '}
                    <span className="font-semibold text-white">{enq.name}</span>
                    <p className="text-[#94A3B8]">
                      {enq.service} · {enq.budget}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#17243A] px-2.5 py-1 text-[11px] font-medium text-white">
                    {enq.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          <h2 className="mt-8 font-display text-base font-bold text-white">Recent Projects</h2>
          <div className="mt-3 space-y-2.5">
            {data.recentProjects.map((p) => (
              <div
                key={p._id || p.slug}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080D19]/70 px-4 py-2.5 text-xs"
              >
                <span className="font-semibold text-white">{p.title}</span>
                <span className="inline-flex items-center gap-1.5 text-[#94A3B8]">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${p.isPublished ? 'text-emerald-400' : 'text-slate-500'}`}
                  />
                  {p.category}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#32D5F5]" />
            <h2 className="font-display text-base font-bold text-white">Activity Timeline</h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.activityTimeline.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">No audit events recorded yet.</p>
            ) : (
              data.activityTimeline.map((log) => (
                <div
                  key={log._id}
                  className="border-l-2 border-[#32D5F5]/40 pl-3 text-xs"
                >
                  <p className="font-mono font-semibold text-white">{log.action}</p>
                  <p className="text-[#94A3B8]">
                    {log.adminEmail} · {log.resource}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
