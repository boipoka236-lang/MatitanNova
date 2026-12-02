import 'dotenv/config';
import { connectDatabase, isDatabaseConnected } from './config/database.js';
import { Admin } from './models/Admin.js';
import { ensureDefaultData } from './scripts/seedDefaults.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '0.0.0.0';

async function bootstrapInitialSuperAdminIfConfigured() {
  const email = (process.env.ADMIN_SEED_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD || '';
  const name = (process.env.ADMIN_SEED_NAME || 'Nilothpol Koner').trim();

  if (!email || password.length < 10) return;

  const existingSuperAdmin = await Admin.countDocuments({ role: 'SUPER_ADMIN' });
  if (existingSuperAdmin > 0) return;

  const passwordHash = await Admin.hashPassword(password);
  await Admin.create({
    name,
    email,
    passwordHash,
    role: 'SUPER_ADMIN',
    isVerified: true,
    isActive: true,
  });
  console.log(`[MatitanNova Bootstrap] Initialized SUPER_ADMIN: ${email}`);
}

async function initDatabaseWithRetry() {
  if (!process.env.MONGODB_URI) {
    console.warn(
      '[MatitanNova DB] MONGODB_URI is not set. Static site & /api/health will still respond; database APIs require MONGODB_URI.',
    );
    return;
  }

  try {
    await connectDatabase();
    console.log('[MatitanNova DB] Connected to MongoDB.');
    await ensureDefaultData();
    await bootstrapInitialSuperAdminIfConfigured();
    console.log('[MatitanNova DB] Default services and settings verified.');
  } catch (err) {
    console.error('[MatitanNova DB] Connection failed:', err.message);
    console.log('[MatitanNova DB] Retrying MongoDB connection in 10s...');
    setTimeout(() => {
      if (!isDatabaseConnected()) {
        initDatabaseWithRetry();
      }
    }, 10_000);
  }
}

const app = createApp();

// Bind HTTP server immediately so Hostinger/Render reverse proxy never gets startup 503
app.listen(PORT, HOST, () => {
  console.log(`[MatitanNova Server] Listening on http://${HOST}:${PORT}`);
  initDatabaseWithRetry();
});
