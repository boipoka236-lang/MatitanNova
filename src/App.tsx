import { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AdminLayout, RequireAdminRole } from './components/admin/AdminLayout';

import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServiceDetailPage, ServicesPage } from './pages/ServicesPage';
import { ProjectDetailPage, ProjectsPage } from './pages/ProjectsPage';
import { FounderPage } from './pages/FounderPage';
import { ContactPage, GetQuotePage } from './pages/ContactPages';
import { NotFoundPage, PrivacyPolicyPage, TermsPage } from './pages/LegalPages';

import {
  AdminForgotPasswordPage,
  AdminLoginPage,
  AdminResetPasswordPage,
  AdminSignupPage,
  AdminVerifyEmailPage,
} from './pages/admin/AdminAuthPages';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import { AdminEnquiriesPage } from './pages/admin/AdminEnquiriesPage';
import { AdminTeamPage } from './pages/admin/AdminTeamPage';
import { AdminFounderPage } from './pages/admin/AdminFounderPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminSecurityPage } from './pages/admin/AdminSecurityPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#080D19] text-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Company & Founder Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/founder" element={<FounderPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/get-a-quote" element={<GetQuotePage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-and-conditions" element={<TermsPage />} />
              <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
              <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />
            </Route>

            {/* Admin Auth Pages */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/signup" element={<AdminSignupPage />} />
            <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
            <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />
            <Route path="/admin/verify-email" element={<AdminVerifyEmailPage />} />

            {/* Protected Admin Control Panel */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route
                path="projects"
                element={
                  <RequireAdminRole roles={['SUPER_ADMIN', 'ADMIN', 'EDITOR']}>
                    <AdminProjectsPage />
                  </RequireAdminRole>
                }
              />
              <Route
                path="services"
                element={
                  <RequireAdminRole roles={['SUPER_ADMIN', 'ADMIN', 'EDITOR']}>
                    <AdminServicesPage />
                  </RequireAdminRole>
                }
              />
              <Route
                path="enquiries"
                element={
                  <RequireAdminRole roles={['SUPER_ADMIN', 'ADMIN', 'SUPPORT']}>
                    <AdminEnquiriesPage />
                  </RequireAdminRole>
                }
              />
              <Route
                path="founder"
                element={
                  <RequireAdminRole roles={['SUPER_ADMIN', 'ADMIN', 'EDITOR']}>
                    <AdminFounderPage />
                  </RequireAdminRole>
                }
              />
              <Route
                path="content"
                element={
                  <RequireAdminRole roles={['SUPER_ADMIN', 'ADMIN', 'EDITOR']}>
                    <AdminContentPage />
                  </RequireAdminRole>
                }
              />
              <Route
                path="team"
                element={
                  <RequireAdminRole roles={['SUPER_ADMIN']}>
                    <AdminTeamPage />
                  </RequireAdminRole>
                }
              />
              <Route
                path="settings"
                element={
                  <RequireAdminRole roles={['SUPER_ADMIN']}>
                    <AdminSettingsPage />
                  </RequireAdminRole>
                }
              />
              <Route
                path="security"
                element={
                  <RequireAdminRole roles={['SUPER_ADMIN']}>
                    <AdminSecurityPage />
                  </RequireAdminRole>
                }
              />
            </Route>

            {/* Fallback */}
            <Route element={<PublicLayout />}>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
