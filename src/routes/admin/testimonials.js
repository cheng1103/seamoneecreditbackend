import express from 'express';
import Testimonial from '../../models/Testimonial.js';
import { protect } from '../../middleware/auth.js';
import { testimonialValidation, handleValidationErrors } from '../../middleware/validate.js';

const router = express.Router();

const parseNumber = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parseBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return undefined;
};

// All routes require authentication
router.use(protect);

// @route   GET /api/admin/testimonials
// @desc    Get all testimonials
// @access  Admin
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseNumber(req.query.page, 1), 1);
    const limit = Math.min(Math.max(parseNumber(req.query.limit, 20), 1), 100);
    const query = {};

    if (req.query.isActive !== undefined) {
      const value = parseBoolean(req.query.isActive);
      if (value !== undefined) query.isActive = value;
    }
    if (req.query.isFeatured !== undefined) {
      const value = parseBoolean(req.query.isFeatured);
      if (value !== undefined) query.isFeatured = value;
    }
    if (req.query.loanType) {
      query.loanType = req.query.loanType;
    }
    if (req.query.search) {
      const regex = { $regex: req.query.search, $options: 'i' };
      query.$or = [
        { name: regex },
        { location: regex },
        { occupation: regex },
        { 'content.en': regex },
        { 'content.ms': regex },
      ];
    }
    if (req.query.minRating) {
      query.rating = { $gte: parseFloat(req.query.minRating) || 1 };
    }

    const sort =
      req.query.sortBy === 'order'
        ? { order: 1, createdAt: -1 }
        : { createdAt: -1 };

    const [testimonials, total] = await Promise.all([
      Testimonial.find(query)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      Testimonial.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: testimonials,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get testimonials error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/testimonials/:id
// @desc    Get testimonial by ID
// @access  Admin
router.get('/:id', async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found',
      });
    }

    res.json({
      success: true,
      data: testimonial,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/admin/testimonials
// @desc    Create new testimonial
// @access  Admin
router.post('/', testimonialValidation, handleValidationErrors, async (req, res) => {
  try {
    const testimonial = await Testimonial.create(req.body);

    res.status(201).json({
      success: true,
      data: testimonial,
    });
  } catch (error) {
    console.error('Create testimonial error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/admin/testimonials/:id
// @desc    Update testimonial
// @access  Admin
router.put('/:id', testimonialValidation, handleValidationErrors, async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found',
      });
    }

    res.json({
      success: true,
      data: testimonial,
    });
  } catch (error) {
    console.error('Update testimonial error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/admin/testimonials/:id
// @desc    Delete testimonial
// @access  Admin
router.delete('/:id', async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found',
      });
    }

    res.json({
      success: true,
      message: 'Testimonial deleted',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
