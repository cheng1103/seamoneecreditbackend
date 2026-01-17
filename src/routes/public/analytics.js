import express from 'express';
import { trackPageVisit, trackCustomEvent } from '../../services/analytics.js';
import { analyticsLimiter } from '../../middleware/rateLimit.js';
import { getClientIp } from '../../utils/request.js';

const router = express.Router();

const normalizePath = (value) => {
  if (typeof value !== 'string' || !value.trim()) return '/';
  try {
    const trimmed = value.trim();
    return trimmed.startsWith('/') ? trimmed.slice(0, 200) : `/${trimmed.slice(0, 200)}`;
  } catch {
    return '/';
  }
};

const cleanRef = (value, fallback = 'direct') => {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  return value.trim().slice(0, 100);
};

const normalizeEventName = (value) => {
  if (typeof value !== 'string' || !value.trim()) return null;
  return value.trim().toLowerCase().slice(0, 60);
};

router.post('/track', analyticsLimiter, async (req, res) => {
  try {
    const {
      path = '/',
      source = 'direct',
      device = 'desktop',
      browser = 'unknown',
      state,
      visitorId,
    } = req.body;

    const payload = {
      path: normalizePath(path),
      source: cleanRef(source, 'direct'),
      device: typeof device === 'string' ? device.slice(0, 50) : 'desktop',
      browser: typeof browser === 'string' ? browser.slice(0, 50) : 'unknown',
      state: typeof state === 'string' ? state.slice(0, 50) : undefined,
      visitorId: typeof visitorId === 'string' ? visitorId.slice(0, 100) : undefined,
    };

    await trackPageVisit({ ...payload, visitorId: payload.visitorId || getClientIp(req) });

    res.json({ success: true });
  } catch (error) {
    console.error('Analytics track error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record analytics event',
    });
  }
});

router.post('/event', analyticsLimiter, async (req, res) => {
  try {
    const name = normalizeEventName(req.body?.name);
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event name',
      });
    }

    await trackCustomEvent(name);
    res.json({ success: true });
  } catch (error) {
    console.error('Analytics event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record analytics event',
    });
  }
});

export default router;
