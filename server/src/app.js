import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import adminRoutes from './routes/adminRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

import { getLastDatabaseError, isDatabaseConnected } from './config/database.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { getUploadsDir } from './middleware/uploadMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDistPath = path.resolve(currentDir, '../../dist');
const publicDirPath = path.resolve(currentDir, '../../public');

function requireDatabase(_req, res, next) {
  if (isDatabaseConnected()) {
    return next();
  }
  return res.status(503).json({
    success: false,
    message:
      'Database connection is not ready yet. Check MONGODB_URI and MongoDB Atlas Network Access.',
    detail: process.env.NODE_ENV === 'production' ? undefined : getLastDatabaseError(),
  });
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", 'https://www.googletagmanager.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          connectSrc: ["'self'", 'https:'],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: null,
        },
      },
    }),
  );

  const configuredOrigins = (
    process.env.CORS_ORIGIN ||
    'http://localhost:5173,https://matitannova.com,https://www.matitannova.com'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use((req, res, next) => {
    const requestOrigin = req.headers.origin;
    const host = req.headers.host;
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (configuredOrigins.includes(origin)) return callback(null, true);
        // Allow same-host origin automatically (supports Hostinger preview domains & custom domains)
        try {
          if (host && new URL(origin).host === host) {
            return callback(null, true);
          }
        } catch {
          // ignore malformed origin
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })(req, res, next);
  });

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  app.use(express.json({ limit: '150kb' }));
  app.use(express.urlencoded({ extended: false, limit: '150kb' }));
  app.use(cookieParser());

  // Serve favicon cleanly so browsers/bots never log 404/503 noise
  const faviconSvgPath = existsSync(path.join(frontendDistPath, 'favicon.svg'))
    ? path.join(frontendDistPath, 'favicon.svg')
    : path.join(publicDirPath, 'favicon.svg');

  app.get(['/favicon.ico', '/favicon.png'], (_req, res) => {
    if (existsSync(faviconSvgPath)) {
      res.type('image/svg+xml');
      return res.sendFile(faviconSvgPath);
    }
    return res.status(204).end();
  });

  // Uploaded images
  app.use('/uploads', express.static(getUploadsDir()));

  // API rate limiter
  app.use('/api', apiLimiter);

  // Instant health check (never blocked by DB)
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      dbConnected: isDatabaseConnected(),
      service: 'matitannova-api',
      timestamp: new Date().toISOString(),
    });
  });

  // Public API routes (fast-fail if DB is offline)
  app.use('/api/projects', requireDatabase, projectRoutes);
  app.use('/api/services', requireDatabase, serviceRoutes);
  app.use('/api/enquiries', requireDatabase, enquiryRoutes);
  app.use('/api/settings', requireDatabase, settingsRoutes);

  // Admin API routes
  app.use('/api/admin', requireDatabase, adminRoutes);

  // Unknown API routes return API 404
  app.use('/api', notFoundHandler);

  // Serve React production build
  if (existsSync(frontendDistPath)) {
    app.use(
      express.static(frontendDistPath, {
        maxAge: '1d',
        index: false,
      }),
    );

    // React Router SPA fallback
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      const indexHtml = path.join(frontendDistPath, 'index.html');
      if (!existsSync(indexHtml)) {
        return res
          .status(503)
          .send('Frontend build not found. Run "npm run build" before starting.');
      }
      return res.sendFile(indexHtml, (err) => {
        if (err) next(err);
      });
    });
  } else {
    app.get('/', (_req, res) => {
      res.status(200).json({
        ok: true,
        message: 'MatitanNova API server running. Run "npm run build" to serve frontend.',
      });
    });
  }

  app.use(errorHandler);

  return app;
}
