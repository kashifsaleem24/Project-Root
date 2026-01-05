import { verifyToken } from '../utils/jwt.js';
import { httpError } from '../utils/httpError.js';

export function requireAuth(req, _res, next) {
  const header = req.header('authorization') || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) return next(httpError(401, 'Missing Bearer token'));

  try {
    const payload = verifyToken(token);
    req.user = payload;
    return next();
  } catch {
    return next(httpError(401, 'Invalid or expired token'));
  }
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role === 'admin') return next();
  return next(httpError(403, 'Admin privileges required'));
}
