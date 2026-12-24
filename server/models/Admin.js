import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin'], default: 'admin' },
  },
  { timestamps: true }
);

adminSchema.methods.toSafeJSON = function toSafeJSON() {
  return { id: this._id.toString(), email: this.email, role: this.role };
};

export const Admin = mongoose.model('Admin', adminSchema);