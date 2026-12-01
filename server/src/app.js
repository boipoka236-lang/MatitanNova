
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import adminRoutes from './routes/adminRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

import { apiLimiter } from './middleware/rateLimiter.js';
import { getUploadsDir } from './middleware/uploadMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

// Locate the React production build folder
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDistPath = path.resolve(currentDir, '../../dist');

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  const allowedOrigins = (
    process.env.CORS_ORIGIN ||
    'http://localhost:5173,https://matitannova.com,https://www.matitannova.com'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed by CORS'));
        }
      },
      credentials: true,
    }),
  );

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  app.use(express.json({ limit: '150kb' }));
  app.use(express.urlencoded({ extended: false, limit: '150kb' }));
  app.use(cookieParser());

  // Uploaded images
  app.use('/uploads', express.static(getUploadsDir()));

  // API rate limiter
  app.use('/api', apiLimiter);

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'matitannova-api',
      timestamp: new Date().toISOString(),
    });
  });

  // Public API routes
  app.use('/api/projects', projectRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/enquiries', enquiryRoutes);
  app.use('/api/settings', settingsRoutes);

  // Admin API routes
  app.use('/api/admin', adminRoutes);

  // Unknown API routes return API 404
  app.use('/api', notFoundHandler);

  // Serve React production build
  app.use(express.static(frontendDistPath));

  // React Router fallback
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }

    res.sendFile(
      path.join(frontendDistPath, 'index.html'),
      (err) => {
        if (err) next(err);
      },
    );
  });

  // Global error handler (keep last)
  app.use(errorHandler);

  return app;
}
