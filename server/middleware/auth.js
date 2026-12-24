import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET;

export function signToken(admin) {
  if (!SECRET) throw new Error('JWT_SECRET is not set');
  return jwt.sign({ sub: admin.id, role: admin.role }, SECRET, { expiresIn: '7d' });
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  try {
    const payload = jwt.verify(token, SECRET);
    req.admin = { id: payload.sub, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ message: 'Session expired or invalid' });
  }
}