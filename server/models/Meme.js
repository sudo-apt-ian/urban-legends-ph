import mongoose from 'mongoose';

const memeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: '', trim: true, maxlength: 4000 },
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    tags: { type: [String], default: [], validate: (v) => v.length <= 20 },
    year: { type: Number, min: 1980, max: 2026 },
    source: { type: String, default: '', trim: true, maxlength: 300 },
    views: { type: Number, default: 0, min: 0 },
    likes: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['published', 'draft'], default: 'published' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

memeSchema.virtual('id').get(function () {
  return this._id.toString();
});

memeSchema.index({ status: 1, createdAt: -1 });
memeSchema.index({ category: 1, createdAt: -1 });
memeSchema.index({ views: -1 });
memeSchema.index({ likes: -1 });

memeSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

export const Meme = mongoose.model('Meme', memeSchema);