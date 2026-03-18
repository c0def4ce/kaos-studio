
import express from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { readDb, writeDb } from '../utils/db.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ ok: false, message: 'name, email, password required' });
  }

  const db = await readDb();
  const exists = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) return res.status(409).json({ ok: false, message: 'Email already registered' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: uuid(),
    name,
    email,
    passwordHash,
    createdAt: new Date().toISOString()
  };
  db.users.push(user);

  // Seed demo project for the first user as a better preview experience
  db.projects.push({
    id: uuid(),
    ownerEmail: email,
    title: 'New KAOS Client Project',
    status: 'Queued',
    progress: 12,
    framework: 'Pending',
    milestones: [
      { name: 'Discovery', done: true },
      { name: 'UI Direction', done: False },
      { name: 'Build + Integration', done: False }
    ],
    updates: [
      { date: new Date().toISOString().slice(0,10), text: 'Project created in client dashboard.' }
    ]
  });

  await writeDb(db);
  const token = signToken(user);
  res.json({ ok: true, token, user: { id: user.id, name: user.name, email: user.email } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ ok: false, message: 'email, password required' });
  }

  const db = await readDb();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return res.status(401).json({ ok: false, message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ ok: false, message: 'Invalid credentials' });

  const token = signToken(user);
  res.json({ ok: true, token, user: { id: user.id, name: user.name, email: user.email } });
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ ok: true, user: req.user });
});

export default router;
