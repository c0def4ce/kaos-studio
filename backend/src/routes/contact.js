
import express from 'express';

const router = express.Router();

router.post('/', async (req, res) => {
  const payload = req.body || {};
  try {
    if (process.env.CONTACT_FORWARD_URL) {
      await fetch(process.env.CONTACT_FORWARD_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    if (process.env.DISCORD_WEBHOOK_URL) {
      const content = [
        '**New KAOS Studio V10 enquiry**',
        `**Name:** ${payload.name || 'N/A'}`,
        `**Email:** ${payload.email || 'N/A'}`,
        `**Framework:** ${payload.framework || 'N/A'}`,
        `**Budget:** ${payload.budget || 'N/A'}`,
        `**Details:** ${payload.details || 'N/A'}`
      ].join('\n');

      await fetch(process.env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
    }

    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ ok: false, message: String(error) });
  }
});

export default router;
