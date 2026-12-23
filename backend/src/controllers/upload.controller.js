import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { createHttpError } from '../utils/apiHelpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');
const ALLOWED_FOLDERS = new Set(['rooms', 'products', 'kyc']);

const storage = multer.diskStorage({
  destination(req, _file, cb) {
    const folder = req.params.folder;
    if (!ALLOWED_FOLDERS.has(folder)) {
      return cb(createHttpError(400, 'Upload folder must be rooms, products, or kyc.'));
    }
    const dir = path.join(UPLOADS_ROOT, folder);
    fs.mkdirSync(dir, { recursive: true });
    return cb(null, dir);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const token = crypto.randomBytes(6).toString('hex');
    cb(null, `${Date.now()}-${token}${ext}`);
  },
});

export const uploadMiddleware = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export function handleFileUpload(req, res, next) {
  if (!req.file) {
    return next(createHttpError(400, 'No file provided for upload.'));
  }
  const folder = req.params.folder;
  return res.status(201).json({
    success: true,
    url: `/uploads/${folder}/${req.file.filename}`,
  });
}
