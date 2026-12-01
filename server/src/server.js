import 'dotenv/config';
import { connectDatabase } from './config/database.js';
import { ensureDefaultData } from './scripts/seedDefaults.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 5000);

async function bootstrap() {
  try {
    await connectDatabase();
    console.log('[MatitanNova DB] Connected to MongoDB.');
    await ensureDefaultData();
    console.log('[MatitanNova DB] Verified default services, projects, and settings.');
  } catch (err) {
    console.error('[MatitanNova DB] Connection failed:', err.message);
    process.exit(1);
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[MatitanNova API] Server running on http://localhost:${PORT}`);
  });
}

bootstrap();
