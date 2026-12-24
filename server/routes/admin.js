import { Router } from 'express';
import multer from 'multer';
import { Meme } from '../models/Meme.js';
import { Category } from '../models/Category.js';
import { Collection } from '../models/Collection.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadImage, usingCloudinary } from '../lib/uploads.js';

export const adminRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    cb(null, allowed.includes(file.mimetype));
  },
});

adminRouter.post('/upload', requireAdmin, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'An image file is required.' });
    const result = await uploadImage(req.file, req.file.originalname);
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
});

adminRouter.get('/stats', requireAdmin, async (req, res, next) => {
  try {
    const [totals] = await Meme.aggregate([
      {
        $group: {
          _id: null,
          views: { $sum: '$views' },
          likes: { $sum: '$likes' },
        },
      },
    ]);
    const byStatus = await Meme.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const recent = await Meme.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('category', 'name slug')
      .select('title imageUrl status createdAt year views likes');

    return res.json({
      totals: {
        memes: await Meme.countDocuments(),
        published: byStatus.find((entry) => entry._id === 'published')?.count || 0,
        drafts: byStatus.find((entry) => entry._id === 'draft')?.count || 0,
        categories: await Category.countDocuments(),
        collections: await Collection.countDocuments(),
        views: totals?.views || 0,
        likes: totals?.likes || 0,
        storage: usingCloudinary ? 'cloudinary' : 'local',
      },
      recent,
    });
  } catch (error) {
    return next(error);
  }
});