import express from 'express';
import FAQ from '../../models/FAQ.js';
import { protect } from '../../middleware/auth.js';
import { faqValidation, handleValidationErrors } from '../../middleware/validate.js';

const router = express.Router();

const parseNumber = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }
  return undefined;
};

// All routes require authentication
router.use(protect);

// @route   GET /api/admin/faqs
// @desc    Get all FAQs
// @access  Admin
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseNumber(req.query.page, 1), 1);
    const limit = Math.min(Math.max(parseNumber(req.query.limit, 50), 1), 200);
    const query = {};

    if (req.query.category) {
      query.category = req.query.category;
    }
    if (req.query.isActive !== undefined) {
      const value = parseBoolean(req.query.isActive);
      if (value !== undefined) {
        query.isActive = value;
      }
    }
    if (req.query.search) {
      const regex = { $regex: req.query.search, $options: 'i' };
      query.$or = [
        { 'question.en': regex },
        { 'question.ms': regex },
        { 'answer.en': regex },
        { 'answer.ms': regex },
      ];
    }

    const sort = req.query.sortBy === 'order'
      ? { order: 1, createdAt: -1 }
      : { createdAt: -1 };

    const [faqs, total] = await Promise.all([
      FAQ.find(query)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      FAQ.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: faqs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get FAQs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/faqs/:id
// @desc    Get FAQ by ID
// @access  Admin
router.get('/:id', async (req, res) => {
  try {
    const faq = await FAQ.findById(req.params.id);

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: 'FAQ not found',
      });
    }

    res.json({
      success: true,
      data: faq,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/admin/faqs
// @desc    Create new FAQ
// @access  Admin
router.post('/', faqValidation, handleValidationErrors, async (req, res) => {
  try {
    const faq = await FAQ.create(req.body);

    res.status(201).json({
      success: true,
      data: faq,
    });
  } catch (error) {
    console.error('Create FAQ error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/admin/faqs/:id
// @desc    Update FAQ
// @access  Admin
router.put('/:id', faqValidation, handleValidationErrors, async (req, res) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: 'FAQ not found',
      });
    }

    res.json({
      success: true,
      data: faq,
    });
  } catch (error) {
    console.error('Update FAQ error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/admin/faqs/:id
// @desc    Delete FAQ
// @access  Admin
router.delete('/:id', async (req, res) => {
  try {
    const faq = await FAQ.findByIdAndDelete(req.params.id);

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: 'FAQ not found',
      });
    }

    res.json({
      success: true,
      message: 'FAQ deleted',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
