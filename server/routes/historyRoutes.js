import { Router } from 'express';
import { clearHistory, getHistory } from '../services/storeService.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : 'all';
    const history = await getHistory({ status });
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load monitoring history.' });
  }
});

router.delete('/', async (_req, res) => {
  try {
    const removedCount = await clearHistory();
    res.json({ cleared: true, removedCount });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to clear monitoring history.' });
  }
});

export default router;
