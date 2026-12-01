import { Router } from 'express';
import { checkWebsiteAvailability } from '../services/checkerService.js';
import { addHistoryEntry } from '../services/storeService.js';

const router = Router();

router.post('/', async (req, res) => {
  const { url } = req.body || {};

  try {
    const result = await checkWebsiteAvailability(url);
    await addHistoryEntry(result, 'checker');
    return res.json(result);
  } catch (err) {
    const statusCode = err.code === 'SSRF_BLOCKED' ? 403 : 400;
    return res.status(statusCode).json({
      error: err.message || 'Invalid URL provided.',
      code: err.code || 'INVALID_URL',
    });
  }
});

export default router;
