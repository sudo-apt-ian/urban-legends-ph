import { Router } from 'express';
import mongoose from 'mongoose';
import { Meme } from '../models/Meme.js';
import { Category } from '../models/Category.js';
import { requireAdmin } from '../middleware/auth.js';
import { deleteImage } from '../lib/uploads.js';

export const publicRouter = Router();
export const adminRouter = Router();

const SORT_MAP = {
  newest: '-createdAt',
  oldest: 'createdAt',
  mostViewed: '-views',
  mostLiked: '-likes',
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeTags(tags) {
  const list = (Array.isArray(tags) ? tags : String(tags || '').split(','))
    .map((tag) => String(tag).trim().replace(/\s+/g, ' '))
    .filter(Boolean);
  return [...new Set(list)].slice(0, 20);
}

function buildFilters(query) {
  const filter = { status: 'published' };
  const { q, category, yearFrom, yearTo, dateFrom, dateTo } = query;

  if (q && String(q).trim()) {
    const regex = new RegExp(escapeRegex(String(q).trim()), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { tags: regex },
    ];
  }

  if (category) {
    filter.category = category;
  }

  if (yearFrom || yearTo) {
    filter.year = {};
    if (yearFrom) filter.year.$gte = Number(yearFrom);
    if (yearTo) filter.year.$lte = Number(yearTo);
  }

  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
  }

  return filter;
}

publicRouter.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 24));
    const sort = SORT_MAP[req.query.sort] || SORT_MAP.newest;

    let filter = buildFilters(req.query);
    let categoryId = null;

    if (req.query.category) {
      const requested = String(req.query.category);
      const byId = mongoose.Types.ObjectId.isValid(requested)
        ? await Category.findById(requested).lean()
        : null;
      const bySlug = byId ? null : await Category.findOne({ slug: requested.toLowerCase() }).lean();
      const categoryDoc = byId || bySlug;
      if (!categoryDoc) {
        return res.json({ items: [], page, limit, total: 0, pages: 0 });
      }
      categoryId = categoryDoc._id.toString();
      filter.category = categoryDoc._id;
    }

    const [items, total] = await Promise.all([
      Meme.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('category'),
      Meme.countDocuments(filter),
    ]);

    return res.json({ items, page, limit, total, pages: Math.ceil(total / limit) || 0 });
  } catch (error) {
    return next(error);
  }
});

publicRouter.get('/random', async (req, res, next) => {
  try {
    const [meme] = await Meme.aggregate([
      { $match: { status: 'published' } },
      { $sample: { size: 1 } },
      { $addFields: { _id: '$_id' } },
    ]);
    if (!meme) return res.status(404).json({ message: 'No published memes yet.' });
    const doc = await Meme.findById(meme._id).populate('category');
    if (!doc) return res.status(404).json({ message: 'Meme not found.' });
    return res.json(doc);
  } catch (error) {
    return next(error);
  }
});

publicRouter.get('/:id', async (req, res, next) => {
  try {
    const meme = await Meme.findOne({ _id: req.params.id, status: 'published' }).populate('category');
    if (!meme) return res.status(404).json({ message: 'Meme not found.' });
    return res.json(meme);
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'Meme not found.' });
    return next(error);
  }
});

publicRouter.post('/:id/view', async (req, res, next) => {
  try {
    const meme = await Meme.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true, status: 'published' }
    ).select('views');
    if (!meme) return res.status(404).json({ message: 'Meme not found.' });
    return res.json({ views: meme.views });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'Meme not found.' });
    return next(error);
  }
});

publicRouter.post('/:id/like', async (req, res, next) => {
  try {
    const meme = await Meme.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    ).select('likes');
    if (!meme) return res.status(404).json({ message: 'Meme not found.' });
    return res.json({ likes: meme.likes });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'Meme not found.' });
    return next(error);
  }
});

function readBody(body, partial = false) {
  const data = {};
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  if (has('title')) {
    const title = String(body.title ?? '').trim();
    if (!title) throw new Error('Title is required.');
    data.title = title;
  }
  if (has('description')) data.description = String(body.description ?? '').trim();
  if (has('imageUrl')) {
    const imageUrl = String(body.imageUrl ?? '').trim();
    if (!imageUrl) throw new Error('An image is required.');
    data.imageUrl = imageUrl;
  }
  if (has('imagePublicId')) data.imagePublicId = String(body.imagePublicId ?? '');
  if (has('source')) data.source = String(body.source ?? '').trim();
  if (has('status')) data.status = body.status === 'draft' ? 'draft' : 'published';

  if (has('categoryId')) {
    if (!body.categoryId) throw new Error('Category is required.');
    data.category = body.categoryId;
  }
  if (has('tags')) data.tags = normalizeTags(body.tags);
  if (has('year')) {
    const year = Number(body.year);
    if (!Number.isFinite(year) || year < 1980 || year > 2026) {
      throw new Error('Year must be between 1980 and 2026.');
    }
    data.year = year;
  }

  if (!partial) {
    if (!data.title) throw new Error('Title is required.');
    if (!data.imageUrl) throw new Error('An image is required.');
    if (!data.category) throw new Error('Category is required.');
    if (data.year === undefined) throw new Error('Year is required.');
  }
  if (partial && Object.keys(data).length === 0) {
    throw new Error('No fields to update.');
  }

  return data;
}

adminRouter.post('/', requireAdmin, async (req, res, next) => {
  try {
    const data = readBody(req.body || {});
    if (!mongoose.Types.ObjectId.isValid(data.category)) {
      return res.status(400).json({ message: 'Select a valid category.' });
    }
    const category = await Category.findById(data.category);
    if (!category) return res.status(400).json({ message: 'Selected category does not exist.' });

    const meme = await Meme.create({ ...data, category: category._id });
    await meme.populate('category');
    return res.status(201).json(meme);
  } catch (error) {
    if (error.message && error.message.includes('required')) {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
});

adminRouter.get('/', requireAdmin, async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 24));
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;

    const [items, total] = await Promise.all([
      Meme.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('category'),
      Meme.countDocuments(filter),
    ]);
    return res.json({ items, page, limit, total, pages: Math.ceil(total / limit) || 0 });
  } catch (error) {
    return next(error);
  }
});

adminRouter.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const existing = await Meme.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Meme not found.' });

    const data = readBody(req.body || {}, true);
    if (data.category) {
      const category = await Category.findById(data.category);
      if (!category) return res.status(400).json({ message: 'Selected category does not exist.' });
    }

    const imageChanged = data.imageUrl && data.imageUrl !== existing.imageUrl;
    const meme = await Meme.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    }).populate('category');

    if (imageChanged && existing.imagePublicId) {
      await deleteImage(existing.imagePublicId);
    }
    return res.json(meme);
  } catch (error) {
    if (error.message && error.message.includes('required')) {
      return res.status(400).json({ message: error.message });
    }
    if (error.name === 'CastError') return res.status(404).json({ message: 'Meme not found.' });
    return next(error);
  }
});

adminRouter.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const meme = await Meme.findByIdAndDelete(req.params.id);
    if (!meme) return res.status(404).json({ message: 'Meme not found.' });
    if (meme.imagePublicId) await deleteImage(meme.imagePublicId);
    return res.json({ deleted: true, id: meme.id });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'Meme not found.' });
    return next(error);
  }
});