import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

import { ADMIN_USERNAME, ADMIN_PASSWORD } from '../config.js';
import { store } from '../storage/index.js';
import { httpError } from '../utils/httpError.js';
import { signToken } from '../utils/jwt.js';

export const authRouter = Router();

const registerSchema = z.object({
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/, 'Use only letters, numbers, underscore'),
  password: z.string().min(6).max(200)
});

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const { username, password } = registerSchema.parse(req.body);

    if (username === ADMIN_USERNAME) throw httpError(400, 'Username not allowed');

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await store.write(async (db) => {
      const exists = db.users.some((u) => u.username === username);
      if (exists) throw httpError(409, 'Username already exists');
      db.users.push({ username, passwordHash, role: 'user' });
      return db;
    });

    void result;
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { username, password } = loginSchema.parse(req.body);

    if (username === ADMIN_USERNAME) {
      if (password !== ADMIN_PASSWORD) throw httpError(401, 'Invalid username or password');
      const token = signToken({ username: ADMIN_USERNAME, role: 'admin' });
      return res.json({ token, role: 'admin' });
    }

    // Demo behavior (per requirements): no real authentication for non-admin users.
    // Any username/password is accepted; the username is treated as the user identifier.
    // If the user does not exist yet, create it on first login.
    const db = await store.read();
    const existing = db.users.find((u) => u.username === username);

    if (existing) {
      const role = existing.role || 'user';
      const token = signToken({ username, role });
      return res.json({ token, role });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await store.write(async (next) => {
      next.users.push({ username, passwordHash, role: 'user' });
      return next;
    });

    const token = signToken({ username, role: 'user' });
    return res.json({ token, role: 'user' });
  } catch (err) {
    next(err);
  }
});
