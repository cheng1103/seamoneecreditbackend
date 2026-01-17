import express from 'express';
import FAQ from '../../models/FAQ.js';

const router = express.Router();

// @route   GET /api/faqs
// @desc    Get all active FAQs
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;

    const query = { isActive: true };
    if (category) {
      query.category = category;
    }

    const faqs = await FAQ.find(query)
      .select('-__v')
      .sort({ category: 1, order: 1 });

    // Group by category
    const grouped = faqs.reduce((acc, faq) => {
      if (!acc[faq.category]) {
        acc[faq.category] = [];
      }
      acc[faq.category].push(faq);
      return acc;
    }, {});

    res.json({
      success: true,
      data: faqs,
      grouped,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/faqs/categories
// @desc    Get FAQ categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await FAQ.distinct('category', { isActive: true });

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
