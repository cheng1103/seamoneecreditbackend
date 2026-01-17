import express from 'express';
import PageContent from '../../models/PageContent.js';
import SiteSettings from '../../models/SiteSettings.js';

const router = express.Router();

// @route   GET /api/content/settings
// @desc    Get site settings (public info only)
// @access  Public
router.get('/settings', async (req, res) => {
  try {
    const settings = await SiteSettings.getSettings();

    // Return only public settings
    res.json({
      success: true,
      data: {
        siteName: settings.siteName,
        tagline: settings.tagline,
        logo: settings.logo,
        favicon: settings.favicon,
        contact: settings.contact,
        businessHours: settings.businessHours,
        social: settings.social,
        seo: settings.seo,
        features: settings.features,
        legal: settings.legal,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/content/page/:page
// @desc    Get page content
// @access  Public
router.get('/page/:page', async (req, res) => {
  try {
    const content = await PageContent.findOne({
      page: req.params.page,
      isActive: true,
    }).select('-__v');

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Page content not found',
      });
    }

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
