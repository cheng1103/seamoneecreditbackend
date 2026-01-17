import express from 'express';
import SiteSettings from '../../models/SiteSettings.js';
import { protect, authorize } from '../../middleware/auth.js';

const router = express.Router();

router.use(protect);

const normalizeSlug = (value = '') => {
  const slug = value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug;
};

const sanitizeMapUrl = (value, fallback = '') => {
  if (typeof value !== 'string') {
    return fallback;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return fallback;
    }
    const hostname = parsed.hostname.toLowerCase();
    const isGoogleHost =
      hostname === 'google.com' ||
      hostname.endsWith('.google.com') ||
      hostname.endsWith('.google.com.my') ||
      hostname === 'maps.app.goo.gl';
    if (!isGoogleHost) {
      return fallback;
    }
    return trimmed;
  } catch (error) {
    return fallback;
  }
};

const ensureLocalized = (value = {}, fallback = {}) => ({
  en: value?.en ?? fallback?.en ?? '',
  ms: value?.ms ?? fallback?.ms ?? '',
});

const ensureAddress = (value = {}, fallback = {}) => ({
  en: value?.en ?? fallback?.en ?? '',
  ms: value?.ms ?? fallback?.ms ?? '',
});

const ensureObject = (value = {}, fallback = {}) => ({
  ...fallback,
  ...value,
});

const ensureArray = (value, fallback = []) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }
  return fallback;
};

const ensureBoolean = (value, fallback) => {
  if (typeof value === 'boolean') return value;
  return typeof fallback === 'boolean' ? fallback : false;
};

const ensureNumber = (value, fallback) => {
  if (value === null || value === undefined || value === '') {
    return typeof fallback === 'number' ? fallback : undefined;
  }
  const parsed = Number(value);
  if (Number.isFinite(parsed)) {
    return parsed;
  }
  return typeof fallback === 'number' ? fallback : undefined;
};

const ensureGeo = (value = {}, fallback = {}) => {
  const lat = ensureNumber(value?.lat, fallback?.lat);
  const lng = ensureNumber(value?.lng, fallback?.lng);
  return lat === undefined && lng === undefined ? undefined : { lat, lng };
};

const ensureLocalizedArray = (value, fallback = []) => {
  if (!Array.isArray(value)) {
    return fallback;
  }
  return value
    .map((item) => ensureLocalized(item, {}))
    .filter((entry) => (entry.en || entry.ms)?.trim());
};

const ensureFaqs = (value, fallback = []) => {
  if (!Array.isArray(value)) {
    return fallback;
  }
  return value
    .map((item) => {
      const question = ensureLocalized(item?.question, {});
      const answer = ensureLocalized(item?.answer, {});
      if (!(question.en || question.ms || answer.en || answer.ms)) {
        return null;
      }
      return { question, answer };
    })
    .filter(Boolean);
};

const ensureRatingSummary = (value = {}, fallback = {}) => {
  const score = ensureNumber(value?.score, fallback?.score);
  const count = ensureNumber(value?.count, fallback?.count);
  if (score === undefined && count === undefined) {
    return fallback?.score || fallback?.count ? fallback : undefined;
  }
  return {
    score,
    count: typeof count === 'number' ? Math.max(0, Math.round(count)) : undefined,
  };
};

const sanitizeLocations = (incoming = [], existing = []) => {
  if (!Array.isArray(incoming)) {
    return existing || [];
  }
  const existingMap = new Map((existing || []).map((loc) => [loc.slug, loc]));
  const seen = new Set();
  return incoming
    .map((entry) => {
      const slug = normalizeSlug(entry?.slug || '');
      if (!slug) {
        return null;
      }
      if (seen.has(slug)) {
        return null;
      }
      seen.add(slug);
      const fallback = existingMap.get(slug) || {};
      return {
        slug,
        name: ensureLocalized(entry.name, fallback.name),
        summary: ensureLocalized(entry.summary, fallback.summary),
        address: ensureLocalized(entry.address, fallback.address),
        phone: entry.phone ?? fallback.phone ?? '',
        whatsapp: entry.whatsapp ?? fallback.whatsapp ?? '',
        email: entry.email ?? fallback.email ?? '',
        hours: ensureLocalized(entry.hours, fallback.hours),
        mapEmbedUrl: sanitizeMapUrl(entry.mapEmbedUrl, fallback.mapEmbedUrl ?? ''),
        geo: ensureGeo(entry.geo, fallback.geo),
        services: ensureLocalizedArray(entry.services, fallback.services || []),
        areasServed: ensureLocalizedArray(entry.areasServed, fallback.areasServed || []),
        faqs: ensureFaqs(entry.faqs, fallback.faqs || []),
        ratingSummary: ensureRatingSummary(entry.ratingSummary, fallback.ratingSummary),
      };
    })
    .filter(Boolean);
};

const buildSettingsPayload = (body = {}, existing = {}) => ({
  siteName: body.siteName ?? existing.siteName ?? 'SeaMoneeCredit',
  tagline: ensureLocalized(body.tagline, existing.tagline),
  logo: ensureObject(body.logo, existing.logo),
  favicon: body.favicon ?? existing.favicon ?? '',
  contact: {
    phone: body.contact?.phone ?? existing.contact?.phone ?? '',
    whatsapp: body.contact?.whatsapp ?? existing.contact?.whatsapp ?? '',
    email: body.contact?.email ?? existing.contact?.email ?? '',
    address: ensureAddress(body.contact?.address, existing.contact?.address),
    googleMapsUrl: sanitizeMapUrl(
      body.contact?.googleMapsUrl,
      existing.contact?.googleMapsUrl ?? ''
    ),
    geo: ensureGeo(body.contact?.geo, existing.contact?.geo),
  },
  businessHours: ensureLocalized(body.businessHours, existing.businessHours),
  social: ensureObject(body.social, existing.social),
  seo: {
    defaultTitle: ensureLocalized(body.seo?.defaultTitle, existing.seo?.defaultTitle),
    defaultDescription: ensureLocalized(
      body.seo?.defaultDescription,
      existing.seo?.defaultDescription
    ),
    keywords: ensureArray(body.seo?.keywords, existing.seo?.keywords ?? []),
    aggregateRating: ensureRatingSummary(body.seo?.aggregateRating, existing.seo?.aggregateRating),
    googleVerification:
      body.seo?.googleVerification ?? existing.seo?.googleVerification ?? '',
  },
  features: {
    showWhatsappButton: ensureBoolean(
      body.features?.showWhatsappButton,
      existing.features?.showWhatsappButton ?? true
    ),
    showLoanCalculator: ensureBoolean(
      body.features?.showLoanCalculator,
      existing.features?.showLoanCalculator ?? true
    ),
    enableBlog: ensureBoolean(
      body.features?.enableBlog,
      existing.features?.enableBlog ?? true
    ),
    enableTestimonials: ensureBoolean(
      body.features?.enableTestimonials,
      existing.features?.enableTestimonials ?? true
    ),
  },
  legal: {
    companyName: body.legal?.companyName ?? existing.legal?.companyName ?? '',
    registrationNumber:
      body.legal?.registrationNumber ?? existing.legal?.registrationNumber ?? '',
    licenseNumber: body.legal?.licenseNumber ?? existing.legal?.licenseNumber ?? '',
  },
  analytics: {
    googleAnalyticsId:
      body.analytics?.googleAnalyticsId ?? existing.analytics?.googleAnalyticsId ?? '',
    facebookPixelId:
      body.analytics?.facebookPixelId ?? existing.analytics?.facebookPixelId ?? '',
  },
  locations: sanitizeLocations(body.locations, existing.locations),
});

// @route   GET /api/admin/settings
// @desc    Get site settings
// @access  Admin
router.get('/', async (req, res) => {
  try {
    const settings = await SiteSettings.getSettings();

    res.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/admin/settings
// @desc    Update site settings
// @access  Admin
router.put('/', authorize('super-admin'), async (req, res) => {
  try {
    const currentSettings = await SiteSettings.getSettings();
    const payload = buildSettingsPayload(req.body, currentSettings.toObject());

    currentSettings.set(payload);
    await currentSettings.save();

    res.json({
      success: true,
      data: currentSettings,
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
