import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { Admin } from '../models/Admin.js';
import { ensureDefaultData } from './seedDefaults.js';

async function run() {
  const email = (process.env.ADMIN_SEED_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD || '';
  const name = (process.env.ADMIN_SEED_NAME || 'Nilothpol Koner').trim();

  if (!email || !password || password.length < 10) {
    console.error(
      'ERROR: Provide ADMIN_SEED_EMAIL and a strong ADMIN_SEED_PASSWORD (min 10 chars) in .env.',
    );
    process.exit(1);
  }

  await connectDatabase();
  await ensureDefaultData();

  const existing = await Admin.findOne({ email });
  const passwordHash = await Admin.hashPassword(password);

  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    existing.role = 'SUPER_ADMIN';
    existing.isVerified = true;
    existing.isActive = true;
    existing.failedLoginAttempts = 0;
    existing.lockUntil = null;
    await existing.save();
    console.log(`[MatitanNova Bootstrap] Updated SUPER_ADMIN account: ${name} <${email}>`);
  } else {
    await Admin.create({
      name,
      email,
      passwordHash,
      role: 'SUPER_ADMIN',
      isVerified: true,
      isActive: true,
    });
    console.log(`[MatitanNova Bootstrap] Created SUPER_ADMIN account: ${name} <${email}>`);
  }

  await disconnectDatabase();
}

run().catch((err) => {
  console.error('[MatitanNova Bootstrap] Failed:', err);
  process.exit(1);
});
