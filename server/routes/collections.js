import { Router } from 'express';
import { Collection } from '../models/Collection.js';
import { Meme } from '../models/Meme.js';
import { requireAdmin } from '../middleware/auth.js';

export const publicRouter = Router();
export const adminRouter = Router();

publicRouter.get('/', async (req, res, next) => {
  try {
    const collections = await Collection.find()
      .sort({ createdAt: -1 })
      .select('title description coverImage memes createdAt')
      .populate('memes', 'title imageUrl')
      .lean();
    const items = collections.map((collection) => ({
      ...collection,
      id: collection._id.toString(),
      count: collection.memes.length,
    }));
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
});

publicRouter.get('/:id', async (req, res, next) => {
  try {
    const collection = await Collection.findById(req.params.id)
      .populate({
        path: 'memes',
        match: { status: 'published' },
        populate: { path: 'category' },
      })
      .lean();
    if (!collection) return res.status(404).json({ message: 'Collection not found.' });
    return res.json(collection);
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'Collection not found.' });
    return next(error);
  }
});

async function validateMemeIds(ids) {
  if (!ids) return [];
  if (!Array.isArray(ids)) {
    const error = new Error('Memes must be a list of ids.');
    error.status = 400;
    throw error;
  }
  const unique = [...new Set(ids.map(String).filter(Boolean))];
  if (unique.length !== ids.length) {
    const error = new Error('Meme ids must not contain empty values.');
    error.status = 400;
    throw error;
  }
  const invalid = unique.filter((id) => !/^[0-9a-fA-F]{24}$/.test(id));
  if (invalid.length > 0) {
    const error = new Error('One or more meme ids are invalid.');
    error.status = 400;
    throw error;
  }
  const found = await Meme.find({ _id: { $in: unique } }).select('_id').lean();
  if (found.length !== unique.length) {
    const error = new Error('One or more memes no longer exist.');
    error.status = 400;
    throw error;
  }
  return unique;
}

adminRouter.get('/', requireAdmin, async (_req, res, next) => {
  try {
    const collections = await Collection.find()
      .sort({ createdAt: -1 })
      .select('title description coverImage memes createdAt')
      .lean();
    return res.json({
      items: collections.map((collection) => ({
        ...collection,
        id: collection._id.toString(),
        count: collection.memes.length,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

function isValidCover(value) {
  return /^(https?:\/\/|\/)/.test(value);
}

adminRouter.post('/', requireAdmin, async (req, res, next) => {
  try {
    const title = String(req.body?.title || '').trim();
    if (!title) return res.status(400).json({ message: 'Collection title is required.' });
    const memes = await validateMemeIds(req.body?.memes);
    if (memes.length === 0) return res.status(400).json({ message: 'Add at least one meme to the collection.' });
    const coverImage = String(req.body?.coverImage || '').trim();
    if (coverImage && !isValidCover(coverImage)) return res.status(400).json({ message: 'Cover image must be a valid URL (http://, https://, or /uploads/...).' });
    const collection = await Collection.create({
      title,
      description: String(req.body?.description || '').trim(),
      coverImage,
      memes,
    });
    return res.status(201).json(collection);
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    return next(error);
  }
});

adminRouter.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const collection = await Collection.findById(req.params.id);
    if (!collection) return res.status(404).json({ message: 'Collection not found.' });

    if (req.body?.title !== undefined) {
      const title = String(req.body.title).trim();
      if (!title) return res.status(400).json({ message: 'Collection title is required.' });
      collection.title = title;
    }
    if (req.body?.description !== undefined) {
      collection.description = String(req.body.description).trim();
    }
    if (req.body?.coverImage !== undefined) {
      collection.coverImage = String(req.body.coverImage).trim();
    }
    if (req.body?.memes !== undefined) {
      const memes = await validateMemeIds(req.body.memes);
      if (memes.length === 0) return res.status(400).json({ message: 'Add at least one meme to the collection.' });
      collection.memes = memes;
    }
    if (req.body?.coverImage !== undefined) {
      const coverImage = String(req.body.coverImage).trim();
      if (coverImage && !isValidCover(coverImage)) return res.status(400).json({ message: 'Cover image must be a valid URL (http://, https://, or /uploads/...).' });
      collection.coverImage = coverImage;
    }
    await collection.save();
    return res.json(collection);
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    if (error.name === 'CastError') return res.status(404).json({ message: 'Collection not found.' });
    return next(error);
  }
});

adminRouter.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const collection = await Collection.findByIdAndDelete(req.params.id);
    if (!collection) return res.status(404).json({ message: 'Collection not found.' });
    return res.json({ deleted: true, id: collection.id });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'Collection not found.' });
    return next(error);
  }
});