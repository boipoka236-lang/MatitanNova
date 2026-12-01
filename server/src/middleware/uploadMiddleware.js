import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';

const UPLOAD_DIR = path.resolve(process.cwd(), 'server', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME_EXT = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_EXT[file.mimetype];
    const safeName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

export const uploadProjectImage = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB max per file
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const expectedExt = ALLOWED_MIME_EXT[file.mimetype];
    if (!expectedExt || !['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
      cb(new Error('Only PNG, JPG, JPEG, and WEBP image files up to 2MB are allowed.'));
      return;
    }
    cb(null, true);
  },
});

export function getUploadsDir() {
  return UPLOAD_DIR;
}
