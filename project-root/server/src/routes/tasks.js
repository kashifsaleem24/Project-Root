import { Router } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';

import { requireAuth } from '../middleware/auth.js';
import { store } from '../storage/index.js';
import { httpError } from '../utils/httpError.js';

export const tasksRouter = Router();

tasksRouter.use(requireAuth);

const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional()
});

tasksRouter.post('/', async (req, res, next) => {
  try {
    const { title, description } = createTaskSchema.parse(req.body);
    const createdBy = req.user.username;

    const task = {
      id: nanoid(),
      title,
      ...(description ? { description } : {}),
      createdBy
    };

    await store.write(async (db) => {
      db.tasks.push(task);
      return db;
    });

    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

tasksRouter.get('/', async (req, res, next) => {
  try {
    const db = await store.read();
    if (req.user.role === 'admin') return res.json(db.tasks);
    return res.json(db.tasks.filter((t) => t.createdBy === req.user.username));
  } catch (err) {
    next(err);
  }
});

// Optional delete
tasksRouter.delete('/:id', async (req, res, next) => {
  try {
    const taskId = req.params.id;

    const updated = await store.write(async (db) => {
      const idx = db.tasks.findIndex((t) => t.id === taskId);
      if (idx === -1) throw httpError(404, 'Task not found');

      const task = db.tasks[idx];
      const isAdmin = req.user.role === 'admin';
      const isOwner = task.createdBy === req.user.username;
      if (!isAdmin && !isOwner) throw httpError(403, 'Not allowed to delete this task');

      db.tasks.splice(idx, 1);
      return db;
    });

    void updated;
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
