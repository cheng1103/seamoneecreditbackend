import Analytics from '../models/Analytics.js';

const normalize = (value = '', fallback) => (value || fallback).toString().toLowerCase();

const getDeviceFromUserAgent = (device) => {
  const normalized = (device || '').toLowerCase();
  if (normalized.includes('mobile')) return 'mobile';
  if (normalized.includes('tablet')) return 'tablet';
  return 'desktop';
};

export async function trackPageVisit({
  path = '/',
  source = 'direct',
  device = 'desktop',
  browser = 'unknown',
  state,
  visitorId,
}) {
  try {
    await Analytics.trackPageView(
      path,
      normalize(source, 'direct'),
      getDeviceFromUserAgent(device),
      browser || 'unknown',
      state,
      visitorId
    );
  } catch (error) {
    console.error('trackPageVisit error:', error);
  }
}

export async function trackApplicationSubmission() {
  try {
    const todayDoc = await Analytics.getToday();
    todayDoc.applications.submitted = (todayDoc.applications.submitted || 0) + 1;
    await todayDoc.save();
  } catch (error) {
    console.error('trackApplicationSubmission error:', error);
  }
}

export async function trackApplicationStatus(status) {
  try {
    const todayDoc = await Analytics.getToday();
    if (status === 'approved') {
      todayDoc.applications.approved = (todayDoc.applications.approved || 0) + 1;
    } else if (status === 'rejected') {
      todayDoc.applications.rejected = (todayDoc.applications.rejected || 0) + 1;
    }
    await todayDoc.save();
  } catch (error) {
    console.error('trackApplicationStatus error:', error);
  }
}

export async function trackCustomEvent(name = 'unknown') {
  try {
    const todayDoc = await Analytics.getToday();
    const normalized = name.trim().toLowerCase().slice(0, 60) || 'unknown';
    todayDoc.events = todayDoc.events || [];
    const existing = todayDoc.events.find((event) => event.name === normalized);
    if (existing) {
      existing.count = (existing.count || 0) + 1;
    } else {
      todayDoc.events.push({ name: normalized, count: 1 });
    }
    await todayDoc.save();
  } catch (error) {
    console.error('trackCustomEvent error:', error);
  }
}
