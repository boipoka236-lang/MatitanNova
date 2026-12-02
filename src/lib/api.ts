import type { EnquiryApiResponse, EnquiryPayload } from '../../shared/enquirySchema';
import type { ServiceDetail } from '../data/company';
import type { ProjectRecord } from '../data/projects';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Short-lived access token kept strictly in JS memory (never in localStorage or sessionStorage)
let inMemoryAccessToken: string | null = null;

export function setInMemoryAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getInMemoryAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function resolveAssetUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${API_BASE}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
}

export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR' | 'SUPPORT';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  mfaEnabled?: boolean;
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function performRefresh(): Promise<{ accessToken: string; admin: AdminUser } | null> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/admin/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.accessToken) {
      inMemoryAccessToken = data.accessToken;
      return { accessToken: data.accessToken, admin: data.admin };
    }
    return null;
  } catch {
    return null;
  }
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  requireAuth = false,
  retryOn401 = true,
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'XMLHttpRequest');

  if (requireAuth && inMemoryAccessToken) {
    headers.set('Authorization', `Bearer ${inMemoryAccessToken}`);
  }

  const response = await fetchWithTimeout(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (response.status === 401 && requireAuth && retryOn401) {
    const refreshed = await performRefresh();
    if (refreshed) {
      return apiRequest<T>(endpoint, options, true, false);
    }
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Backend API did not return JSON. Ensure the Express server is running.');
  }

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.message || 'Request failed') as Error & {
      status?: number;
      mfaRequired?: boolean;
      fieldErrors?: Record<string, string[] | undefined>;
    };
    err.status = response.status;
    err.mfaRequired = data.mfaRequired;
    err.fieldErrors = data.fieldErrors;
    throw err;
  }
  return data as T;
}

// --- Public APIs ---
export async function fetchPublicServices(): Promise<ServiceDetail[]> {
  const res = await apiRequest<{ services: ServiceDetail[] }>('/api/services');
  return res.services;
}

export async function fetchServiceBySlug(slug: string): Promise<ServiceDetail> {
  const res = await apiRequest<{ service: ServiceDetail }>(
    `/api/services/${encodeURIComponent(slug)}`,
  );
  return res.service;
}

export async function fetchPublicProjects(params?: {
  category?: string;
  featured?: boolean;
}): Promise<ProjectRecord[]> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'All') query.set('category', params.category);
  if (params?.featured) query.set('featured', 'true');
  const qs = query.toString();
  const res = await apiRequest<{ projects: ProjectRecord[] }>(
    `/api/projects${qs ? `?${qs}` : ''}`,
  );
  return res.projects;
}

export async function fetchProjectBySlug(slug: string): Promise<ProjectRecord> {
  const res = await apiRequest<{ project: ProjectRecord }>(
    `/api/projects/${encodeURIComponent(slug)}`,
  );
  return res.project;
}

export interface SiteSettingsRecord {
  companyName: string;
  officialDomain: string;
  companyEmail: string;
  companyDescription: string;
  wordmarkSettings: {
    tagline: string;
    accentMode: string;
  };
  contactDetails: {
    phone: string;
    address: string;
    contactEmail: string;
    projectsEmail: string;
    supportEmail: string;
  };
  socialLinks: {
    linkedin: string;
    github: string;
    x: string;
  };
  founderProfile: {
    name: string;
    designation: string;
    heroSubtitle: string;
    heroIntro: string;
    biography: string;
    profilePicture: string;
    education: Array<{
      degree: string;
      institution: string;
      period: string;
      focus: string;
      isPlaceholder?: boolean;
    }>;
    technicalSkills: Array<{
      category: string;
      skills: Array<{ name: string; level: number }>;
    }>;
    experience: Array<{
      title: string;
      organization: string;
      period: string;
      location: string;
      summary: string;
      isPlaceholder?: boolean;
    }>;
    socialLinks: {
      linkedin: string;
      github: string;
      email: string;
    };
    resumeSummary: string;
    featuredProjects: Array<{
      title: string;
      category: string;
      description: string;
      technologies: string[];
      screenshot: string;
      githubUrl: string;
      liveUrl: string;
      isSample?: boolean;
    }>;
  };
  homepageContent: {
    heroHeadline: string;
    heroDescription: string;
    heroPillars: string;
    introHeading: string;
    introDescription: string;
    aboutPageMission: string;
    servicesSectionTitle: string;
    ctaHeadline: string;
    ctaDescription: string;
    ctaButtonText: string;
    footerDescription: string;
    isPublished: boolean;
    draft?: Record<string, unknown> | null;
  };
  seoSettings: {
    defaultTitle: string;
    defaultDescription: string;
    analyticsId: string;
  };
}

export async function fetchPublicSettings(): Promise<SiteSettingsRecord> {
  const res = await apiRequest<{ settings: SiteSettingsRecord }>('/api/settings');
  return res.settings;
}

export async function submitClientEnquiry(
  payload: EnquiryPayload,
): Promise<EnquiryApiResponse> {
  return apiRequest<EnquiryApiResponse>('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// --- Admin Auth APIs ---
export async function loginAdmin(payload: {
  email: string;
  password: string;
  rememberMe?: boolean;
  mfaCode?: string;
}) {
  const res = await fetch(`${API_BASE}/api/admin/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (res.status === 202 && data.mfaRequired) {
    return { mfaRequired: true as const, message: data.message as string };
  }
  if (!res.ok) {
    throw new Error(data.message || 'Sign in failed.');
  }
  setInMemoryAccessToken(data.accessToken);
  return { mfaRequired: false as const, admin: data.admin as AdminUser };
}

export async function refreshAdminSession() {
  return performRefresh();
}

export async function logoutAdmin() {
  try {
    await apiRequest('/api/admin/auth/logout', { method: 'POST' }, false, false);
  } finally {
    setInMemoryAccessToken(null);
  }
}

export async function logoutAllAdminSessions() {
  const res = await apiRequest<{ success: boolean; message: string }>(
    '/api/admin/auth/logout-all',
    { method: 'POST' },
    true,
  );
  setInMemoryAccessToken(null);
  return res;
}

export function signupInvitedAdmin(payload: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  invitationToken: string;
}) {
  return apiRequest<{ success: boolean; message: string }>('/api/admin/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function verifyAdminEmail(token: string) {
  return apiRequest<{ success: boolean; message: string }>('/api/admin/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export function forgotAdminPassword(email: string) {
  return apiRequest<{ success: boolean; message: string }>('/api/admin/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function resetAdminPassword(payload: {
  token: string;
  password: string;
  confirmPassword: string;
}) {
  return apiRequest<{ success: boolean; message: string }>('/api/admin/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function changeAdminPassword(payload: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) {
  return apiRequest<{ success: boolean; message: string }>(
    '/api/admin/auth/change-password',
    { method: 'POST', body: JSON.stringify(payload) },
    true,
  );
}

export function setupAdminMfa() {
  return apiRequest<{ success: boolean; secret: string; otpauthUri: string }>(
    '/api/admin/auth/mfa/setup',
    { method: 'POST' },
    true,
  );
}

export function verifyAdminMfa(code: string) {
  return apiRequest<{ success: boolean; message: string }>(
    '/api/admin/auth/mfa/verify',
    { method: 'POST', body: JSON.stringify({ code }) },
    true,
  );
}

export function disableAdminMfa() {
  return apiRequest<{ success: boolean; message: string }>(
    '/api/admin/auth/mfa/disable',
    { method: 'POST' },
    true,
  );
}

// --- Admin Dashboard ---
export interface EnquiryRecord {
  _id: string;
  referenceId: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  service: string;
  budget: string;
  timeline: string;
  description: string;
  status: 'New' | 'Pending' | 'Contacted' | 'In Progress' | 'Completed' | 'Rejected';
  internalNotes?: string;
  source: string;
  createdAt: string;
}

export interface AuditLogRecord {
  _id: string;
  adminEmail: string;
  action: string;
  resource: string;
  resourceId: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface DashboardStatsResponse {
  stats: {
    totalProjects: number;
    publishedProjects: number;
    totalEnquiries: number;
    pendingEnquiries: number;
    activeServices: number;
    totalAdminUsers: number;
  };
  charts: {
    enquiryStatus: Array<{ label: string; count: number }>;
    projectCategories: Array<{ label: string; count: number }>;
  };
  recentEnquiries: EnquiryRecord[];
  recentProjects: ProjectRecord[];
  activityTimeline: AuditLogRecord[];
}

export function fetchDashboardStats() {
  return apiRequest<DashboardStatsResponse>('/api/admin/dashboard/stats', {}, true);
}

// --- Admin Projects ---
export async function fetchAdminProjects(params?: { q?: string; category?: string }) {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.category) qs.set('category', params.category);
  const res = await apiRequest<{ projects: ProjectRecord[] }>(
    `/api/admin/projects${qs.toString() ? `?${qs}` : ''}`,
    {},
    true,
  );
  return res.projects;
}

export async function createAdminProject(payload: Partial<ProjectRecord>) {
  const res = await apiRequest<{ project: ProjectRecord }>(
    '/api/admin/projects',
    { method: 'POST', body: JSON.stringify(payload) },
    true,
  );
  return res.project;
}

export async function updateAdminProject(id: string, payload: Partial<ProjectRecord>) {
  const res = await apiRequest<{ project: ProjectRecord }>(
    `/api/admin/projects/${id}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    true,
  );
  return res.project;
}

export function deleteAdminProject(id: string) {
  return apiRequest<{ success: boolean }>(`/api/admin/projects/${id}`, { method: 'DELETE' }, true);
}

export async function uploadAdminImage(endpoint: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await apiRequest<{ url: string }>(
    endpoint,
    { method: 'POST', body: formData },
    true,
  );
  return res.url;
}

export async function uploadAdminMultipleImages(
  endpoint: string,
  files: FileList | File[],
): Promise<string[]> {
  const formData = new FormData();
  Array.from(files).forEach((file) => {
    formData.append('images', file);
  });
  const res = await apiRequest<{ urls: string[] }>(
    endpoint,
    { method: 'POST', body: formData },
    true,
  );
  return res.urls;
}

// --- Admin Services ---
export async function fetchAdminServices(): Promise<ServiceDetail[]> {
  const res = await apiRequest<{ services: ServiceDetail[] }>('/api/admin/services', {}, true);
  return res.services;
}

export async function createAdminService(payload: Partial<ServiceDetail>) {
  const res = await apiRequest<{ service: ServiceDetail }>(
    '/api/admin/services',
    { method: 'POST', body: JSON.stringify(payload) },
    true,
  );
  return res.service;
}

export async function updateAdminService(id: string, payload: Partial<ServiceDetail>) {
  const res = await apiRequest<{ service: ServiceDetail }>(
    `/api/admin/services/${id}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    true,
  );
  return res.service;
}

export function deleteAdminService(id: string) {
  return apiRequest<{ success: boolean }>(`/api/admin/services/${id}`, { method: 'DELETE' }, true);
}

// --- Admin Enquiries ---
export async function fetchAdminEnquiries(params?: {
  status?: string;
  service?: string;
  q?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.status) qs.set('status', params.status);
  if (params?.service) qs.set('service', params.service);
  if (params?.q) qs.set('q', params.q);
  const res = await apiRequest<{ enquiries: EnquiryRecord[] }>(
    `/api/admin/enquiries${qs.toString() ? `?${qs}` : ''}`,
    {},
    true,
  );
  return res.enquiries;
}

export async function updateAdminEnquiry(
  id: string,
  payload: { status?: EnquiryRecord['status']; internalNotes?: string },
) {
  const res = await apiRequest<{ enquiry: EnquiryRecord }>(
    `/api/admin/enquiries/${id}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
    true,
  );
  return res.enquiry;
}

export function deleteAdminEnquiry(id: string) {
  return apiRequest<{ success: boolean }>(`/api/admin/enquiries/${id}`, { method: 'DELETE' }, true);
}

// --- Admin Team ---
export interface TeamMemberRecord {
  _id: string;
  name: string;
  email: string;
  role: AdminRole;
  isVerified: boolean;
  isActive: boolean;
  mfaEnabled: boolean;
  failedLoginAttempts: number;
  lastLogin: string | null;
  createdAt: string;
}

export interface InvitationRecord {
  _id: string;
  email: string;
  role: AdminRole;
  expiresAt: string;
  usedAt: string | null;
  revokedAt: string | null;
  invitedBy?: { name: string; email: string };
}

export function fetchTeamData() {
  return apiRequest<{ members: TeamMemberRecord[]; invitations: InvitationRecord[] }>(
    '/api/admin/team',
    {},
    true,
  );
}

export function inviteTeamMember(payload: {
  email: string;
  role: 'ADMIN' | 'EDITOR' | 'SUPPORT';
  expiresInHours?: number;
}) {
  return apiRequest<{
    success: boolean;
    message: string;
    oneTimeToken: string;
    emailSent: boolean;
  }>('/api/admin/team/invite', { method: 'POST', body: JSON.stringify(payload) }, true);
}

export function updateTeamMember(
  id: string,
  payload: { role?: AdminRole; isActive?: boolean },
) {
  return apiRequest<{ member: TeamMemberRecord }>(
    `/api/admin/team/${id}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
    true,
  );
}

export function deleteTeamMember(id: string) {
  return apiRequest<{ success: boolean }>(`/api/admin/team/${id}`, { method: 'DELETE' }, true);
}

export function revokeInvitation(id: string) {
  return apiRequest<{ success: boolean }>(
    `/api/admin/team/invitations/${id}`,
    { method: 'DELETE' },
    true,
  );
}

// --- Admin Settings / CMS / Founder ---
export async function fetchAdminSettings(): Promise<SiteSettingsRecord> {
  const res = await apiRequest<{ settings: SiteSettingsRecord }>('/api/admin/settings', {}, true);
  return res.settings;
}

export async function updateAdminSettings(payload: Partial<SiteSettingsRecord>) {
  const res = await apiRequest<{ settings: SiteSettingsRecord }>(
    '/api/admin/settings',
    { method: 'PUT', body: JSON.stringify(payload) },
    true,
  );
  return res.settings;
}

// --- Security Center ---
export interface SecurityOverviewResponse {
  mfaEnabled: boolean;
  activeSessions: Array<{
    id: string;
    userAgent: string;
    ipHash: string;
    createdAt: string;
    expiresAt: string;
  }>;
  loginHistory: Array<{
    timestamp: string;
    success: boolean;
    ipHash: string;
    userAgent: string;
    reason: string;
  }>;
  failedLoginEvents: Array<{
    adminEmail: string;
    timestamp: string;
    ipHash: string;
    reason: string;
  }>;
  adminAccounts: Array<{
    id: string;
    name: string;
    email: string;
    role: AdminRole;
    isActive: boolean;
    isVerified: boolean;
    mfaEnabled: boolean;
    failedLoginAttempts: number;
    isLocked: boolean;
    activeSessionCount: number;
    lastLogin: string | null;
  }>;
  auditLogs: AuditLogRecord[];
}

export function fetchSecurityOverview() {
  return apiRequest<SecurityOverviewResponse>('/api/admin/security/overview', {}, true);
}
