
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { readDb, writeDb } from '../utils/db.js';

const router = express.Router();

router.post('/chat', requireAuth, async (req, res) => {
  const { message } = req.body || {};
  if (!message) return res.status(400).json({ ok: false, message: 'message required' });

  const db = await readDb();
  const userProjects = db.projects.filter(p => p.ownerEmail?.toLowerCase() === req.user.email.toLowerCase());
  const projectSummary = userProjects.length
    ? userProjects.map(p => `- ${p.title}: ${p.status}, ${p.progress}% complete, framework ${p.framework}`).join('\n')
    : 'No active projects found for this user.';

  const systemPrompt = [
    'You are KAOS Studio Assistant, an on-site AI helper for a FiveM development studio.',
    'Be concise, premium in tone, and helpful.',
    'Use the project summary when the user asks about their dashboard, progress, milestones, or current work.',
    'Never invent project facts beyond the supplied summary.'
  ].join(' ');

  let reply = '';
  if (process.env.OPENAI_API_KEY) {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-5-mini',
        input: [
          { role: 'system', content: [{ type: 'input_text', text: `${systemPrompt}\n\nProject summary:\n${projectSummary}` }] },
          { role: 'user', content: [{ type: 'input_text', text: message }] }
        ]
      })
    });

    const data = await response.json();
    reply =
      data?.output_text ||
      data?.output?.map(item => item?.content?.map(c => c?.text).join(' ')).join(' ').trim() ||
      'I could not generate a response.';
  } else {
    reply = `AI is not configured yet. Add OPENAI_API_KEY to enable live responses. Current project summary:\n${projectSummary}`;
  }

  db.messages.push({
    id: `msg_${Date.now()}`,
    email: req.user.email,
    role: 'user',
    text: message,
    createdAt: new Date().toISOString()
  });
  db.messages.push({
    id: `msg_${Date.now()+1}`,
    email: req.user.email,
    role: 'assistant',
    text: reply,
    createdAt: new Date().toISOString()
  });
  await writeDb(db);

  res.json({ ok: true, reply });
});

export default router;
