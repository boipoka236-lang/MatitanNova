import { Router } from 'express';
import {
  changePassword,
  createInvitation,
  disableMfa,
  forgotPassword,
  login,
  logout,
  logoutAllSessions,
  me,
  refresh,
  resetPassword,
  setupMfa,
  signupWithInvitation,
  verifyAndEnableMfa,
  verifyEmail,
} from '../controllers/authController.js';
import {
  createProject,
  deleteProject,
  listAdminProjects,
  updateProject,
  uploadAsset,
  uploadMultipleAssets,
} from '../controllers/projectController.js';
import {
  createService,
  deleteService,
  listAdminServices,
  updateService,
} from '../controllers/serviceController.js';
import {
  deleteEnquiry,
  getEnquiryById,
  listEnquiries,
  updateEnquiry,
} from '../controllers/enquiryController.js';
import {
  deleteTeamMember,
  inviteTeamMember,
  listTeamAndInvitations,
  revokeInvitation,
  updateTeamMember,
} from '../controllers/teamController.js';
import { getAdminSettings, updateSettings } from '../controllers/settingsController.js';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { getSecurityOverview } from '../controllers/securityController.js';

import {
  requireAuth,
  requireCsrfProtection,
  requireRole,
} from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { uploadProjectImage } from '../middleware/uploadMiddleware.js';

const router = Router();

// --- Authentication Routes (/api/admin/auth/*) ---
router.post('/auth/login', authLimiter, login);
router.post('/auth/refresh', requireCsrfProtection, refresh);
router.post('/auth/logout', requireCsrfProtection, logout);
router.post('/auth/signup', authLimiter, signupWithInvitation);
router.post('/auth/verify-email', authLimiter, verifyEmail);
router.post('/auth/forgot-password', authLimiter, forgotPassword);
router.post('/auth/reset-password', authLimiter, resetPassword);

router.get('/auth/me', requireAuth, me);
router.post('/auth/logout-all', requireAuth, logoutAllSessions);
router.post('/auth/change-password', requireAuth, changePassword);
router.post('/auth/mfa/setup', requireAuth, setupMfa);
router.post('/auth/mfa/verify', requireAuth, verifyAndEnableMfa);
router.post('/auth/mfa/disable', requireAuth, disableMfa);
router.post(
  '/auth/invitations',
  requireAuth,
  requireRole('SUPER_ADMIN'),
  createInvitation,
);

// --- Dashboard (/api/admin/dashboard/stats) ---
router.get(
  '/dashboard/stats',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT'),
  getDashboardStats,
);

// --- Projects (/api/admin/projects) ---
router.get(
  '/projects',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  listAdminProjects,
);
router.post(
  '/projects',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  createProject,
);
router.post(
  '/projects/upload',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  uploadProjectImage.single('image'),
  uploadAsset,
);
router.post(
  '/projects/upload-multiple',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  uploadProjectImage.array('images', 10),
  uploadMultipleAssets,
);
router.put(
  '/projects/:id',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  updateProject,
);
router.delete(
  '/projects/:id',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  deleteProject,
);

// --- Services (/api/admin/services) ---
router.get(
  '/services',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  listAdminServices,
);
router.post(
  '/services',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  createService,
);
router.post(
  '/services/upload',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  uploadProjectImage.single('image'),
  uploadAsset,
);
router.put(
  '/services/:id',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  updateService,
);
router.delete(
  '/services/:id',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  deleteService,
);

// --- Enquiries (/api/admin/enquiries) ---
router.get(
  '/enquiries',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  listEnquiries,
);
router.get(
  '/enquiries/:id',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  getEnquiryById,
);
router.patch(
  '/enquiries/:id',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  updateEnquiry,
);
router.delete(
  '/enquiries/:id',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  deleteEnquiry,
);

// --- Team Management (/api/admin/team) - SUPER_ADMIN ONLY ---
router.get('/team', requireAuth, requireRole('SUPER_ADMIN'), listTeamAndInvitations);
router.post('/team/invite', requireAuth, requireRole('SUPER_ADMIN'), inviteTeamMember);
router.patch('/team/:id', requireAuth, requireRole('SUPER_ADMIN'), updateTeamMember);
router.delete('/team/:id', requireAuth, requireRole('SUPER_ADMIN'), deleteTeamMember);
router.delete(
  '/team/invitations/:id',
  requireAuth,
  requireRole('SUPER_ADMIN'),
  revokeInvitation,
);

// --- Settings, CMS & Founder Profile (/api/admin/settings) ---
router.get(
  '/settings',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  getAdminSettings,
);
router.put(
  '/settings',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  updateSettings,
);
router.post(
  '/settings/upload',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  uploadProjectImage.single('image'),
  uploadAsset,
);

// --- Security Center & Audit Logs (/api/admin/security) - SUPER_ADMIN ONLY ---
router.get(
  '/security/overview',
  requireAuth,
  requireRole('SUPER_ADMIN'),
  getSecurityOverview,
);

export default router;
