import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

export const uploadDirectory = fileURLToPath(new URL('../uploads/', import.meta.url));
mkdirSync(uploadDirectory, { recursive: true });

const allowedTypes = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/heic': '.heic',
  'image/heif': '.heif',
  'video/mp4': '.mp4',
  'video/quicktime': '.mov',
  'video/webm': '.webm',
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => callback(null, `${randomUUID()}${allowedTypes[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: {
    files: 2,
    fields: 10,
    fileSize: 50 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    if (!Object.prototype.hasOwnProperty.call(allowedTypes, file.mimetype)) {
      const error = new Error('Gunakan foto JPEG, PNG, WebP, HEIC atau video MP4, MOV, WebM.');
      error.status = 415;
      callback(error);
      return;
    }
    callback(null, true);
  },
});

export const recipeMediaUpload = upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'video', maxCount: 1 },
]);
export const singleRecipeMediaUpload = upload.single('media');

export function uploadedFilePath(filename) {
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp|heic|heif|mp4|mov|webm)$/i.test(filename)) return null;
  return resolve(uploadDirectory, filename);
}

export async function removeUploadedFile(filename) {
  const filePath = uploadedFilePath(filename);
  if (!filePath) return;
  try {
    await unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
