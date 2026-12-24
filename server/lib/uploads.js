import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

const cloudinaryEnabled = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export const usingCloudinary = cloudinaryEnabled;

export const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const EXT_BY_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export async function uploadImage(buffer, originalName) {
  const mime = buffer.mimetype;
  if (!ALLOWED_MIME.has(mime)) {
    throw new Error('Unsupported image type. Use JPG, PNG, WEBP or GIF.');
  }

  if (cloudinaryEnabled) {
    const result = await cloudinary.uploader.upload(
      `data:${mime};base64,${buffer.toString('base64')}`,
      { folder: 'urban-legends', resource_type: 'image', format: EXT_BY_MIME[mime] }
    );
    return { url: result.secure_url, publicId: result.public_id };
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const ext = EXT_BY_MIME[mime];
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const data = buffer?.buffer ?? buffer;
  await fs.writeFile(path.join(UPLOAD_DIR, name), data);
  return { url: `/uploads/${name}`, publicId: '' };
}

export async function deleteImage(publicId) {
  if (!publicId || !cloudinaryEnabled) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Image delete failed:', error.message);
  }
}