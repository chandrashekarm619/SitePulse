import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import healthRoutes from './routes/healthRoutes.js';
import checkRoutes from './routes/checkRoutes.js';
import monitorRoutes from './routes/monitorRoutes.js';
import historyRoutes from './routes/historyRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.use('/api/health', healthRoutes);
app.use('/api/check', checkRoutes);
app.use('/api/monitors', monitorRoutes);
app.use('/api/history', historyRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve built frontend in production if dist exists
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  res.status(500).json({
    error: err?.message || 'Internal server error.',
  });
});

app.listen(PORT, () => {
  console.log(`SitePulse backend running on http://localhost:${PORT}`);
});
