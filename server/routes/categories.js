import { Router } from 'express';
import { Category } from '../models/Category.js';
import { Meme } from '../models/Meme.js';
import { requireAdmin } from '../middleware/auth.js';

export const publicRouter = Router();
export const adminRouter = Router();

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function uniqueSlug(name, excludeId) {
  const base = slugify(name) || `category-${Date.now()}`;
  let slug = base;
  let suffix = 2;
  while (await Category.findOne({ slug, _id: { $ne: excludeId } }).lean()) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

publicRouter.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    const counts = await Meme.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((entry) => [String(entry._id), entry.count]));

    const items = categories.map((category) => ({
      ...category,
      count: countMap.get(String(category._id)) || 0,
    }));
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
});

adminRouter.get('/', requireAdmin, async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    const counts = await Meme.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((entry) => [String(entry._id), entry.count]));
    return res.json({
      items: categories.map((category) => ({
        ...category,
        count: countMap.get(String(category._id)) || 0,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

adminRouter.post('/', requireAdmin, async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Category name is required.' });
    const slug = await uniqueSlug(name);
    const category = await Category.create({
      name,
      slug,
      description: String(req.body?.description || '').trim(),
    });
    return res.status(201).json(category);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'That category already exists.' });
    return next(error);
  }
});

adminRouter.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });

    if (req.body?.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name) return res.status(400).json({ message: 'Category name is required.' });
      category.name = name;
      category.slug = await uniqueSlug(name, category._id);
    }
    if (req.body?.description !== undefined) {
      category.description = String(req.body.description).trim();
    }
    await category.save();
    return res.json(category);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'That category already exists.' });
    if (error.name === 'CastError') return res.status(404).json({ message: 'Category not found.' });
    return next(error);
  }
});

adminRouter.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    const count = await Meme.countDocuments({ category: category._id });
    if (count > 0) {
      return res.status(400).json({ message: `Reassign or delete ${count} meme(s) before removing this category.` });
    }
    await category.deleteOne();
    return res.json({ deleted: true, id: category.id });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'Category not found.' });
    return next(error);
  }
});