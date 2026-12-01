import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret === 'replace_with_a_cryptographically_random_64_char_secret') {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be set to a strong secret in production.');
    }
    return 'dev-only-insecure-secret-change-in-env';
  }
  return secret;
}

export function issueAccessToken(admin) {
  return jwt.sign(
    {
      sub: admin._id.toString(),
      email: admin.email,
      role: admin.role,
      type: 'access',
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' },
  );
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Access token missing.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.type !== 'access') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token type.',
      });
    }

    const admin = await Admin.findById(decoded.sub);
    if (!admin || !admin.isActive || !admin.isVerified) {
      return res.status(401).json({
        success: false,
        message: 'Account inactive, unverified, or not found.',
      });
    }

    req.admin = {
      id: admin._id.toString(),
      email: admin.email,
      name: admin.name,
      role: admin.role,
      mfaEnabled: admin.mfaEnabled,
    };

    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired access token.',
    });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }
    if (!allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied for role ${req.admin.role}.`,
      });
    }
    return next();
  };
}

export function requireCsrfProtection(req, res, next) {
  // Double-submit CSRF cookie or explicit custom header protection for cookie-backed auth routes
  const requestedWith = req.headers['x-requested-with'];
  const csrfHeader = req.headers['x-csrf-token'];
  const csrfCookie = req.cookies?.mn_csrf;

  if (requestedWith === 'XMLHttpRequest') {
    return next();
  }
  if (csrfHeader && csrfCookie && csrfHeader === csrfCookie) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'CSRF protection check failed.',
  });
}
