import { Router } from 'express';

const router = Router();
const startedAt = Date.now();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'SitePulse API',
    version: '1.0.0',
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    timestamp: new Date().toISOString(),
  });
});

export default router;
