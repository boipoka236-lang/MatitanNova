import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';
import { Invitation } from '../models/Invitation.js';
import { sendAdminSecurityEmail } from '../config/email.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  invitationCreateSchema,
  loginSchema,
  mfaVerifySchema,
  resetPasswordSchema,
  signupSchema,
  verifyEmailSchema,
} from '../validators/schemas.js';
import { issueAccessToken } from '../middleware/authMiddleware.js';
import {
  buildOtpAuthUri,
  generateRandomToken,
  generateTotpSecret,
  getClientIpHash,
  sha256,
  verifyTotpCode,
} from '../utils/security.js';
import { recordAudit } from '../utils/audit.js';

const REFRESH_COOKIE_NAME = 'mn_refresh';
const CSRF_COOKIE_NAME = 'mn_csrf';

function setAuthCookies(res, rawRefreshToken, rememberMe) {
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const isProd = process.env.NODE_ENV === 'production';

  res.cookie(REFRESH_COOKIE_NAME, rawRefreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/api/admin/auth',
    maxAge,
  });

  res.cookie(CSRF_COOKIE_NAME, generateRandomToken(16), {
    httpOnly: false,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge,
  });
}

function clearAuthCookies(res) {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/api/admin/auth',
  });
  res.clearCookie(CSRF_COOKIE_NAME, {
    httpOnly: false,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  });
}

export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email and password.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const email = parsed.data.email.toLowerCase();
    const ipHash = getClientIpHash(req);
    const userAgent = String(req.headers['user-agent'] || 'unknown').slice(0, 180);

    const admin = await Admin.findOne({ email }).select(
      '+passwordHash +mfaSecret +refreshTokens +loginHistory',
    );

    if (!admin) {
      await recordAudit({
        adminEmail: email,
        action: 'LOGIN_FAILED',
        resource: 'Auth',
        metadata: { reason: 'unknown_email' },
        req,
      });
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (admin.lockUntil && admin.lockUntil > new Date()) {
      return res.status(423).json({
        success: false,
        message: 'Account temporarily locked due to repeated failed attempts. Try again later.',
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This administrative account has been suspended.',
      });
    }

    if (!admin.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email address before signing in.',
      });
    }

    const passwordValid = await admin.comparePassword(parsed.data.password);
    if (!passwordValid) {
      admin.failedLoginAttempts += 1;
      if (admin.failedLoginAttempts >= 5) {
        admin.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      admin.loginHistory = [
        { timestamp: new Date(), success: false, ipHash, userAgent, reason: 'invalid_password' },
        ...(admin.loginHistory || []).slice(0, 24),
      ];
      await admin.save();

      await recordAudit({
        adminId: admin._id,
        adminEmail: admin.email,
        action: 'LOGIN_FAILED',
        resource: 'Auth',
        metadata: { attempts: admin.failedLoginAttempts },
        req,
      });

      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (admin.mfaEnabled) {
      if (!parsed.data.mfaCode) {
        return res.status(202).json({
          success: false,
          mfaRequired: true,
          message: 'Enter the 6-digit authenticator code to complete sign in.',
        });
      }
      if (!verifyTotpCode(admin.mfaSecret, parsed.data.mfaCode)) {
        admin.loginHistory = [
          { timestamp: new Date(), success: false, ipHash, userAgent, reason: 'invalid_mfa' },
          ...(admin.loginHistory || []).slice(0, 24),
        ];
        await admin.save();
        return res.status(401).json({
          success: false,
          mfaRequired: true,
          message: 'Invalid authenticator code.',
        });
      }
    }

    // Successful auth -> reset lockouts, rotate refresh token
    admin.failedLoginAttempts = 0;
    admin.lockUntil = null;
    admin.lastLogin = new Date();

    const rawRefreshToken = generateRandomToken(40);
    const ttlMs = parsed.data.rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const now = new Date();

    admin.refreshTokens = [
      ...(admin.refreshTokens || []).filter((t) => t.expiresAt > now).slice(-4),
      {
        tokenHash: sha256(rawRefreshToken),
        userAgent,
        ipHash,
        expiresAt: new Date(Date.now() + ttlMs),
        createdAt: now,
      },
    ];

    admin.loginHistory = [
      { timestamp: now, success: true, ipHash, userAgent, reason: 'authenticated' },
      ...(admin.loginHistory || []).slice(0, 24),
    ];

    await admin.save();

    const accessToken = issueAccessToken(admin);
    setAuthCookies(res, rawRefreshToken, parsed.data.rememberMe);

    await recordAudit({
      adminId: admin._id,
      adminEmail: admin.email,
      action: 'LOGIN_SUCCESS',
      resource: 'Auth',
      resourceId: admin._id.toString(),
      req,
    });

    return res.json({
      success: true,
      accessToken,
      admin: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        role: admin.role,
        mfaEnabled: admin.mfaEnabled,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawRefresh) {
      return res.status(401).json({ success: false, message: 'Refresh session missing.' });
    }

    const tokenHash = sha256(rawRefresh);
    const admin = await Admin.findOne({ 'refreshTokens.tokenHash': tokenHash }).select(
      '+refreshTokens',
    );

    if (!admin || !admin.isActive || !admin.isVerified) {
      clearAuthCookies(res);
      return res.status(401).json({ success: false, message: 'Refresh session invalid.' });
    }

    const existing = admin.refreshTokens.find((t) => t.tokenHash === tokenHash);
    if (!existing || existing.expiresAt <= new Date()) {
      admin.refreshTokens = admin.refreshTokens.filter((t) => t.tokenHash !== tokenHash);
      await admin.save();
      clearAuthCookies(res);
      return res.status(401).json({ success: false, message: 'Refresh session expired.' });
    }

    // Rotate refresh token
    const newRawRefresh = generateRandomToken(40);
    const remainingMs = Math.max(60 * 60 * 1000, existing.expiresAt.getTime() - Date.now());
    const userAgent = String(req.headers['user-agent'] || 'unknown').slice(0, 180);

    admin.refreshTokens = [
      ...admin.refreshTokens.filter(
        (t) => t.tokenHash !== tokenHash && t.expiresAt > new Date(),
      ),
      {
        tokenHash: sha256(newRawRefresh),
        userAgent,
        ipHash: getClientIpHash(req),
        expiresAt: new Date(Date.now() + remainingMs),
        createdAt: new Date(),
      },
    ];
    await admin.save();

    const accessToken = issueAccessToken(admin);
    setAuthCookies(res, newRawRefresh, remainingMs > 24 * 60 * 60 * 1000);

    return res.json({
      success: true,
      accessToken,
      admin: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        role: admin.role,
        mfaEnabled: admin.mfaEnabled,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawRefresh) {
      const tokenHash = sha256(rawRefresh);
      await Admin.updateOne(
        { 'refreshTokens.tokenHash': tokenHash },
        { $pull: { refreshTokens: { tokenHash } } },
      );
    }
    clearAuthCookies(res);
    return res.json({ success: true, message: 'Signed out cleanly.' });
  } catch (err) {
    return next(err);
  }
}

export async function logoutAllSessions(req, res, next) {
  try {
    await Admin.findByIdAndUpdate(req.admin.id, { $set: { refreshTokens: [] } });
    clearAuthCookies(res);
    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'LOGOUT_ALL_SESSIONS',
      resource: 'Auth',
      resourceId: req.admin.id,
      req,
    });
    return res.json({ success: true, message: 'All active sessions have been revoked.' });
  } catch (err) {
    return next(err);
  }
}

export async function createInvitation(req, res, next) {
  try {
    const parsed = invitationCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid invitation parameters.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const email = parsed.data.email.toLowerCase();
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: 'An administrator account with this email already exists.',
      });
    }

    const rawToken = generateRandomToken(24);
    const expiresAt = new Date(Date.now() + parsed.data.expiresInHours * 60 * 60 * 1000);

    const invitation = await Invitation.create({
      email,
      role: parsed.data.role,
      tokenHash: sha256(rawToken),
      expiresAt,
      invitedBy: req.admin.id,
    });

    const baseUrl = process.env.PUBLIC_SITE_URL || 'https://matitannova.com';
    const inviteUrl = `${baseUrl}/admin/signup?token=${rawToken}&email=${encodeURIComponent(email)}`;

    const emailStatus = await sendAdminSecurityEmail({
      to: email,
      subject: 'Invitation to MatitanNova Admin Control Panel',
      heading: 'You have been invited to MatitanNova Admin',
      bodyText: `Role assigned: ${parsed.data.role}. Use the invitation token or button below within ${parsed.data.expiresInHours} hours to complete your account registration.`,
      actionUrl: inviteUrl,
      actionLabel: 'Complete Registration',
    });

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'INVITE_CREATE',
      resource: 'Invitation',
      resourceId: invitation._id.toString(),
      metadata: { invitedEmail: email, role: parsed.data.role },
      req,
    });

    return res.status(201).json({
      success: true,
      invitation: {
        id: invitation._id.toString(),
        email: invitation.email,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
      },
      // Return raw token once to Super Admin so they can share securely if SMTP isn't configured
      oneTimeToken: rawToken,
      emailSent: emailStatus.sent,
      message: emailStatus.sent
        ? `Invitation created and emailed to ${email}.`
        : `Invitation created for ${email}. Share the one-time token securely (SMTP not configured).`,
    });
  } catch (err) {
    return next(err);
  }
}

export async function signupWithInvitation(req, res, next) {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Please correct the registration fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const email = parsed.data.email.toLowerCase();
    const tokenHash = sha256(parsed.data.invitationToken);

    const invitation = await Invitation.findOne({
      email,
      tokenHash,
      usedAt: null,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!invitation) {
      return res.status(403).json({
        success: false,
        message: 'Invitation token is invalid, expired, revoked, or already used.',
      });
    }

    const existing = await Admin.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await Admin.hashPassword(parsed.data.password);
    const verifyRawToken = generateRandomToken(24);

    const admin = await Admin.create({
      name: parsed.data.name,
      email,
      passwordHash,
      role: invitation.role,
      isVerified: false,
      isActive: true,
      emailVerifyTokenHash: sha256(verifyRawToken),
      emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    invitation.usedAt = new Date();
    await invitation.save();

    const baseUrl = process.env.PUBLIC_SITE_URL || 'https://matitannova.com';
    const verifyUrl = `${baseUrl}/admin/verify-email?token=${verifyRawToken}`;

    const emailStatus = await sendAdminSecurityEmail({
      to: email,
      subject: 'Verify your MatitanNova Admin email',
      heading: 'Verify Your Email Address',
      bodyText: 'Click the button below to verify your email address and activate your MatitanNova Admin account.',
      actionUrl: verifyUrl,
      actionLabel: 'Verify Email',
    });

    await recordAudit({
      adminId: admin._id,
      adminEmail: admin.email,
      action: 'ADMIN_SIGNUP_INVITED',
      resource: 'Admin',
      resourceId: admin._id.toString(),
      metadata: { role: admin.role },
      req,
    });

    return res.status(201).json({
      success: true,
      emailSent: emailStatus.sent,
      message: emailStatus.sent
        ? 'Account registered. Check your email inbox to verify and activate your account.'
        : 'Account registered and awaiting email verification. Configure SMTP or use the verification token issued by your administrator.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Valid verification token is required.',
      });
    }

    const tokenHash = sha256(parsed.data.token);
    const admin = await Admin.findOne({
      emailVerifyTokenHash: tokenHash,
      emailVerifyExpires: { $gt: new Date() },
    }).select('+emailVerifyTokenHash +emailVerifyExpires');

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: 'Verification link is invalid or expired.',
      });
    }

    admin.isVerified = true;
    admin.emailVerifyTokenHash = null;
    admin.emailVerifyExpires = null;
    await admin.save();

    await recordAudit({
      adminId: admin._id,
      adminEmail: admin.email,
      action: 'EMAIL_VERIFIED',
      resource: 'Admin',
      resourceId: admin._id.toString(),
      req,
    });

    return res.json({
      success: true,
      message: 'Email verified successfully. You may now sign in.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    const email = parsed.data.email.toLowerCase();
    const admin = await Admin.findOne({ email, isActive: true });

    if (admin) {
      const resetRawToken = generateRandomToken(24);
      admin.resetPasswordTokenHash = sha256(resetRawToken);
      admin.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
      await admin.save();

      const baseUrl = process.env.PUBLIC_SITE_URL || 'https://matitannova.com';
      const resetUrl = `${baseUrl}/admin/reset-password?token=${resetRawToken}`;

      await sendAdminSecurityEmail({
        to: admin.email,
        subject: 'MatitanNova Admin Password Reset',
        heading: 'Reset Your Admin Password',
        bodyText: 'A password reset was requested for your MatitanNova Admin account. This link expires in 1 hour.',
        actionUrl: resetUrl,
        actionLabel: 'Reset Password',
      });

      await recordAudit({
        adminId: admin._id,
        adminEmail: admin.email,
        action: 'PASSWORD_RESET_REQUESTED',
        resource: 'Auth',
        req,
      });
    }

    // Always return generic response to prevent account enumeration
    return res.json({
      success: true,
      message:
        'If an active account matches that email, password reset instructions have been dispatched.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Please satisfy all password requirements.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const tokenHash = sha256(parsed.data.token);
    const admin = await Admin.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpires +refreshTokens');

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid or expired.',
      });
    }

    admin.passwordHash = await Admin.hashPassword(parsed.data.password);
    admin.resetPasswordTokenHash = null;
    admin.resetPasswordExpires = null;
    admin.refreshTokens = [];
    admin.failedLoginAttempts = 0;
    admin.lockUntil = null;
    await admin.save();

    await recordAudit({
      adminId: admin._id,
      adminEmail: admin.email,
      action: 'PASSWORD_RESET_COMPLETED',
      resource: 'Auth',
      req,
    });

    return res.json({
      success: true,
      message: 'Password reset successfully. You may now sign in with your new password.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Password validation failed.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const admin = await Admin.findById(req.admin.id).select('+passwordHash +refreshTokens');
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found.' });

    const ok = await admin.comparePassword(parsed.data.currentPassword);
    if (!ok) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    admin.passwordHash = await Admin.hashPassword(parsed.data.newPassword);
    admin.refreshTokens = [];
    await admin.save();

    await recordAudit({
      adminId: admin._id,
      adminEmail: admin.email,
      action: 'PASSWORD_CHANGED',
      resource: 'Auth',
      req,
    });

    return res.json({
      success: true,
      message: 'Password updated and other refresh sessions revoked.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function setupMfa(req, res, next) {
  try {
    const admin = await Admin.findById(req.admin.id).select('+mfaSecret');
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found.' });

    const secret = generateTotpSecret();
    admin.mfaSecret = secret;
    await admin.save();

    return res.json({
      success: true,
      secret,
      otpauthUri: buildOtpAuthUri(admin.email, secret),
    });
  } catch (err) {
    return next(err);
  }
}

export async function verifyAndEnableMfa(req, res, next) {
  try {
    const parsed = mfaVerifySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Enter a valid 6-digit code.' });
    }

    const admin = await Admin.findById(req.admin.id).select('+mfaSecret');
    if (!admin || !admin.mfaSecret) {
      return res.status(400).json({ success: false, message: 'Initialize MFA setup first.' });
    }

    if (!verifyTotpCode(admin.mfaSecret, parsed.data.code)) {
      return res.status(400).json({ success: false, message: 'Verification code did not match.' });
    }

    admin.mfaEnabled = true;
    await admin.save();

    await recordAudit({
      adminId: admin._id,
      adminEmail: admin.email,
      action: 'MFA_ENABLED',
      resource: 'Security',
      req,
    });

    return res.json({ success: true, message: 'Two-factor authentication enabled.' });
  } catch (err) {
    return next(err);
  }
}

export async function disableMfa(req, res, next) {
  try {
    const admin = await Admin.findById(req.admin.id).select('+mfaSecret');
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found.' });

    admin.mfaEnabled = false;
    admin.mfaSecret = '';
    await admin.save();

    await recordAudit({
      adminId: admin._id,
      adminEmail: admin.email,
      action: 'MFA_DISABLED',
      resource: 'Security',
      req,
    });

    return res.json({ success: true, message: 'Two-factor authentication disabled.' });
  } catch (err) {
    return next(err);
  }
}

export function me(req, res) {
  return res.json({
    success: true,
    admin: req.admin,
  });
}
