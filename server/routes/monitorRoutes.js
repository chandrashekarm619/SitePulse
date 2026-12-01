import { Router } from 'express';
import { checkWebsiteAvailability } from '../services/checkerService.js';
import {
  addHistoryEntry,
  addMonitor,
  deleteMonitor,
  getMonitorById,
  getMonitors,
  updateMonitorWithResult,
} from '../services/storeService.js';
import { validateAndNormalizeUrl } from '../utils/urlValidator.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const monitors = await getMonitors();
    res.json({ monitors });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load monitored websites.' });
  }
});

router.post('/', async (req, res) => {
  const { name, url, checkNow = true } = req.body || {};
  const validation = validateAndNormalizeUrl(url);

  if (!validation.valid) {
    const status = validation.code === 'SSRF_BLOCKED' ? 403 : 400;
    return res.status(status).json({
      error: validation.error,
      code: validation.code || 'INVALID_URL',
    });
  }

  try {
    let monitor = await addMonitor({ name, url: validation.url });

    if (checkNow) {
      try {
        const checkResult = await checkWebsiteAvailability(monitor.url);
        monitor = (await updateMonitorWithResult(monitor.id, checkResult)) || monitor;
        await addHistoryEntry(checkResult, 'monitor');
      } catch {
        // Keep monitor created even if initial check throws unexpectedly
      }
    }

    return res.status(201).json({ monitor });
  } catch (err) {
    if (err.code === 'DUPLICATE_MONITOR') {
      return res.status(409).json({ error: err.message, code: err.code });
    }
    return res.status(500).json({ error: err.message || 'Failed to add monitor.' });
  }
});

router.post('/check-all', async (req, res) => {
  try {
    const { ids } = req.body || {};
    const allMonitors = await getMonitors();
    const targets =
      Array.isArray(ids) && ids.length > 0
        ? allMonitors.filter((m) => ids.includes(m.id))
        : allMonitors;

    const results = await Promise.all(
      targets.map(async (monitor) => {
        try {
          const checkResult = await checkWebsiteAvailability(monitor.url);
          const updated = await updateMonitorWithResult(monitor.id, checkResult);
          await addHistoryEntry(checkResult, 'monitor');
          return { monitor: updated || monitor, result: checkResult };
        } catch (err) {
          const fallback = {
            url: monitor.url,
            finalUrl: monitor.url,
            status: 'DOWN',
            reachable: false,
            statusCode: null,
            statusText: '',
            httpCategory: 'Blocked',
            statusNote: null,
            responseTimeMs: 0,
            redirectCount: 0,
            checkedAt: new Date().toISOString(),
            error: err.message,
          };
          const updated = await updateMonitorWithResult(monitor.id, fallback);
          return { monitor: updated || monitor, result: fallback };
        }
      })
    );

    const monitors = await getMonitors();
    return res.json({ checkedCount: results.length, monitors, results });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to run batch check.' });
  }
});

router.post('/:id/check', async (req, res) => {
  try {
    const monitor = await getMonitorById(req.params.id);
    if (!monitor) {
      return res.status(404).json({ error: 'Monitored website not found.' });
    }

    const result = await checkWebsiteAvailability(monitor.url);
    const updated = await updateMonitorWithResult(monitor.id, result);
    await addHistoryEntry(result, 'monitor');

    return res.json({ monitor: updated, result });
  } catch (err) {
    const status = err.code === 'SSRF_BLOCKED' ? 403 : 500;
    return res.status(status).json({ error: err.message || 'Failed to check website.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await deleteMonitor(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Monitored website not found.' });
    }
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to delete monitor.' });
  }
});

export default router;
