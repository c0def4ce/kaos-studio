
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { readDb } from '../utils/db.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const db = await readDb();
  const projects = db.projects.filter(p => p.ownerEmail?.toLowerCase() === req.user.email.toLowerCase());
  res.json({ ok: true, projects });
});

export default router;
