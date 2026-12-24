import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
    coverImage: { type: String, default: '' },
    memes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Meme',
        validate: { validator: (value) => value instanceof mongoose.Types.ObjectId, message: 'Invalid meme id.' },
      },
    ],
  },
  { timestamps: true }
);

collectionSchema.virtual('id').get(function () {
  return this._id.toString();
});

collectionSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

export const Collection = mongoose.model('Collection', collectionSchema);