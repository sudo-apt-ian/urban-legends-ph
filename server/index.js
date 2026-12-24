import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

import { connectDb } from './db.js';
import { authRouter } from './routes/auth.js';
import { publicRouter as memesPublic, adminRouter as memesAdmin } from './routes/memes.js';
import { publicRouter as categoriesPublic, adminRouter as categoriesAdmin } from './routes/categories.js';
import { publicRouter as collectionsPublic, adminRouter as collectionsAdmin } from './routes/collections.js';
import { adminRouter as adminTools } from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 5000;
const uploadsDir = path.join(__dirname, '..', 'uploads');

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, uptime: Math.round(process.uptime()) });
});

app.use('/api/auth', authRouter);
app.use('/api/memes', memesPublic);
app.use('/api/categories', categoriesPublic);
app.use('/api/collections', collectionsPublic);

app.use('/api/admin/memes', memesAdmin);
app.use('/api/admin/categories', categoriesAdmin);
app.use('/api/admin/collections', collectionsAdmin);
app.use('/api/admin', adminTools);

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Not found.' });
});

app.use((error, _req, res, _next) => {
  if (error?.name === 'MulterError') {
    return res.status(400).json({ message: 'Upload failed. Max size is 10 MB.' });
  }
  if (error?.message && error.message.includes('Unsupported image type')) {
    return res.status(400).json({ message: error.message });
  }
  console.error('Unhandled error:', error);
  return res.status(500).json({ message: 'Server error.' });
});

async function start() {
  fs.mkdirSync(uploadsDir, { recursive: true });
  await connectDb(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/urban_legends');
  app.listen(PORT, () => {
    console.log(`Urban Legends API listening on http://localhost:${PORT}`);
  });
}

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});

start().catch((error) => {
  console.error('Failed to start:', error.message);
  process.exit(1);
});