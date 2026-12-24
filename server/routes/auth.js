import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { signToken, requireAdmin } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }
    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }
    return res.json({ token: signToken(admin), admin: admin.toSafeJSON() });
  } catch (error) {
    return next(error);
  }
});

authRouter.get('/me', requireAdmin, async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(401).json({ message: 'Admin no longer exists.' });
    return res.json({ admin: admin.toSafeJSON() });
  } catch (error) {
    return next(error);
  }
});