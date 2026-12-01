import { Admin } from '../models/Admin.js';
import { AuditLog } from '../models/AuditLog.js';

export async function getSecurityOverview(req, res, next) {
  try {
    const [currentAdmin, allAdmins, auditLogs] = await Promise.all([
      Admin.findById(req.admin.id)
        .select('name email role mfaEnabled lastLogin +refreshTokens +loginHistory')
        .lean(),
      Admin.find({})
        .select(
          'name email role isVerified isActive mfaEnabled failedLoginAttempts lockUntil lastLogin +refreshTokens +loginHistory',
        )
        .sort({ createdAt: 1 })
        .lean(),
      AuditLog.find({}).sort({ timestamp: -1 }).limit(50).lean(),
    ]);

    const now = new Date();
    const activeSessions = (currentAdmin?.refreshTokens || [])
      .filter((t) => new Date(t.expiresAt) > now)
      .map((t) => ({
        id: t._id,
        userAgent: t.userAgent,
        ipHash: t.ipHash,
        createdAt: t.createdAt,
        expiresAt: t.expiresAt,
      }));

    const loginHistory = (currentAdmin?.loginHistory || []).slice(0, 20);

    const failedLoginEvents = allAdmins
      .flatMap((a) =>
        (a.loginHistory || [])
          .filter((h) => !h.success)
          .map((h) => ({
            adminEmail: a.email,
            timestamp: h.timestamp,
            ipHash: h.ipHash,
            reason: h.reason,
          })),
      )
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 25);

    const adminAccounts = allAdmins.map((a) => ({
      id: a._id,
      name: a.name,
      email: a.email,
      role: a.role,
      isActive: a.isActive,
      isVerified: a.isVerified,
      mfaEnabled: a.mfaEnabled,
      failedLoginAttempts: a.failedLoginAttempts,
      isLocked: Boolean(a.lockUntil && new Date(a.lockUntil) > now),
      activeSessionCount: (a.refreshTokens || []).filter((t) => new Date(t.expiresAt) > now).length,
      lastLogin: a.lastLogin,
    }));

    return res.json({
      success: true,
      mfaEnabled: Boolean(currentAdmin?.mfaEnabled),
      activeSessions,
      loginHistory,
      failedLoginEvents,
      adminAccounts,
      auditLogs,
    });
  } catch (err) {
    return next(err);
  }
}
