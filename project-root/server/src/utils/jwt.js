import jwt from 'jsonwebtoken';
import { getJwtConfig } from '../config.js';

export function signToken(payload) {
  const { secret, expiresIn } = getJwtConfig();
  return jwt.sign(payload, secret, { expiresIn });
}

export function verifyToken(token) {
  const { secret } = getJwtConfig();
  return jwt.verify(token, secret);
}
