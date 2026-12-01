import { useState, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FileEdit,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/BrandLogo';
import type { AdminRole } from '../../lib/api';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  roles: AdminRole[];
}

const ADMIN_NAV: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/admin/dashboard',
    icon: LayoutDashboard,
    roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT'],
  },
  {
    label: 'Projects',
    to: '/admin/projects',
    icon: FolderKanban,
    roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
  },
  {
    label: 'Services',
    to: '/admin/services',
    icon: Layers,
    roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
  },
  {
    label: 'Enquiries',
    to: '/admin/enquiries',
    icon: MessageSquareText,
    roles: ['SUPER_ADMIN', 'ADMIN', 'SUPPORT'],
  },
  {
    label: 'Founder Profile',
    to: '/admin/founder',
    icon: UserCheck,
    roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
  },
  {
    label: 'Website CMS',
    to: '/admin/content',
    icon: FileEdit,
    roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
  },
  {
    label: 'Team',
    to: '/admin/team',
    icon: Users,
    roles: ['SUPER_ADMIN'],
  },
  {
    label: 'Company Settings',
    to: '/admin/settings',
    icon: Settings,
    roles: ['SUPER_ADMIN'],
  },
  {
    label: 'Security Center',
    to: '/admin/security',
    icon: ShieldAlert,
    roles: ['SUPER_ADMIN'],
  },
];

export function RequireAdminRole({
  roles,
  children,
}: {
  roles: AdminRole[];
  children: ReactNode;
}) {
  const { admin } = useAuth();
  if (!admin) return <Navigate to="/admin/login" replace />;
  if (!roles.includes(admin.role)) {
    return (
      <div className="rounded-3xl border border-rose-500/30 bg-[#17243A] p-8 text-center">
        <h2 className="font-display text-xl font-bold text-white">Access Restricted</h2>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Your role (<span className="font-mono text-[#32D5F5]">{admin.role}</span>) does not
          have permission to view this section.
        </p>
        <Link
          to="/admin/dashboard"
          className="mt-5 inline-flex rounded-xl bg-[#2677FF] px-5 py-2.5 text-xs font-semibold text-white"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}

export function AdminLayout() {
  const { admin, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080D19] text-[#94A3B8]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#32D5F5]" />
        Verifying session...
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const visibleNav = ADMIN_NAV.filter((item) => item.roles.includes(admin.role));

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#080D19] text-white lg:flex-row">
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#10182B] px-4 py-3 lg:hidden">
        <BrandLogo to="/admin/dashboard" />
        <button
          type="button"
          onClick={() => setSidebarOpen((v) => !v)}
          className="rounded-xl border border-white/10 bg-[#17243A] p-2 text-white"
          aria-label="Toggle admin sidebar"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } border-b border-white/10 bg-[#10182B] px-5 py-6 lg:block lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r`}
      >
        <div className="hidden lg:block">
          <BrandLogo to="/admin/dashboard" />
          <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-[#32D5F5]">
            Admin Control Panel
          </p>
        </div>

        <nav className="mt-2 flex flex-col gap-1 lg:mt-8">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border border-[#32D5F5]/30 bg-gradient-to-r from-[#2677FF]/25 to-[#8257FF]/20 text-white'
                      : 'text-[#94A3B8] hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0 text-[#32D5F5]" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-8 border-t border-white/10 pt-5">
          <div className="mb-4 rounded-xl border border-white/10 bg-[#17243A]/70 p-3">
            <p className="truncate text-xs font-semibold text-white">{admin.name}</p>
            <p className="truncate text-[11px] text-[#94A3B8]">{admin.email}</p>
            <span className="mt-2 inline-block rounded-full bg-[#2677FF]/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#32D5F5]">
              {admin.role}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#080D19] px-3.5 py-2 text-xs font-medium text-[#94A3B8] hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
