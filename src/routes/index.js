import express from 'express';

// Public routes
import productsRoutes from './public/products.js';
import applicationsRoutes from './public/applications.js';
import blogsRoutes from './public/blogs.js';
import faqsRoutes from './public/faqs.js';
import testimonialsRoutes from './public/testimonials.js';
import contactRoutes from './public/contact.js';
import contentRoutes from './public/content.js';
import whatsappWebhookRoutes from './public/whatsapp-webhook.js';
import analyticsTrackRoutes from './public/analytics.js';

// Admin routes
import adminAuthRoutes from './admin/auth.js';
import adminApplicationsRoutes from './admin/applications.js';
import adminBlogsRoutes from './admin/blogs.js';
import adminFAQsRoutes from './admin/faqs.js';
import adminTestimonialsRoutes from './admin/testimonials.js';
import adminProductsRoutes from './admin/products.js';
import adminAnalyticsRoutes from './admin/analytics.js';
import adminSettingsRoutes from './admin/settings.js';
import adminWhatsappRoutes from './admin/whatsapp.js';
import adminExportRoutes from './admin/export.js';
import adminContactsRoutes from './admin/contacts.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = express.Router();

// Public API routes
router.use('/products', productsRoutes);
router.use('/applications', applicationsRoutes);
router.use('/blogs', blogsRoutes);
router.use('/faqs', faqsRoutes);
router.use('/testimonials', testimonialsRoutes);
router.use('/contact', contactRoutes);
router.use('/content', contentRoutes);
router.use('/whatsapp/webhook', whatsappWebhookRoutes);
router.use('/analytics', analyticsTrackRoutes);

// Admin API routes
router.use('/admin/auth', adminAuthRoutes);
router.use('/admin', csrfProtection);
router.use('/admin/applications', adminApplicationsRoutes);
router.use('/admin/blogs', adminBlogsRoutes);
router.use('/admin/faqs', adminFAQsRoutes);
router.use('/admin/testimonials', adminTestimonialsRoutes);
router.use('/admin/products', adminProductsRoutes);
router.use('/admin/analytics', adminAnalyticsRoutes);
router.use('/admin/settings', adminSettingsRoutes);
router.use('/admin/whatsapp', adminWhatsappRoutes);
router.use('/admin/export', adminExportRoutes);
router.use('/admin/contacts', adminContactsRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
