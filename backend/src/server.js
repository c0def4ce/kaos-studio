
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import aiRoutes from './routes/ai.js';
import contactRoutes from './routes/contact.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const origin = process.env.FRONTEND_ORIGIN || 'http://localhost:8000';

app.use(cors({ origin, credentials: false }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'kaos-studio-v10-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/contact', contactRoutes);

app.listen(PORT, () => {
  console.log(`KAOS Studio V10 backend listening on http://localhost:${PORT}`);
});
