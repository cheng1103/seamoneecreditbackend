import express from 'express';
import Testimonial from '../../models/Testimonial.js';

const router = express.Router();

// @route   GET /api/testimonials
// @desc    Get all active testimonials
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { limit = 10, loanType, branchSlug, minRating } = req.query;
    const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const query = { isActive: true };
    if (loanType) {
      query.loanType = loanType;
    }
    if (branchSlug) {
      query.branchSlug = branchSlug;
    }
    const ratingThreshold = Number(minRating);
    if (!Number.isNaN(ratingThreshold) && ratingThreshold > 0) {
      query.rating = { $gte: ratingThreshold };
    }

    const testimonials = await Testimonial.find(query)
      .select('-__v')
      .sort({ order: 1 })
      .limit(parsedLimit);

    res.json({
      success: true,
      data: testimonials,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/testimonials/featured
// @desc    Get featured testimonials for homepage
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const testimonials = await Testimonial.find({
      isActive: true,
      isFeatured: true,
    })
      .select('-__v')
      .sort({ order: 1 })
      .limit(6);

    res.json({
      success: true,
      data: testimonials,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

router.get('/aggregates', async (req, res) => {
  try {
    const { loanTypes } = req.query;
    const match = { isActive: true, rating: { $gt: 0 } };
    if (loanTypes) {
      const list = String(loanTypes)
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);
      if (list.length) {
        match.loanType = { $in: list };
      }
    }
    const aggregates = await Testimonial.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$loanType',
          score: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);
    const data = aggregates.reduce((acc, entry) => {
      if (!entry?._id) {
        return acc;
      }
      acc[entry._id] = {
        score: Number(entry.score?.toFixed(2) ?? 0),
        count: entry.count || 0,
      };
      return acc;
    }, {});
    res.json({ success: true, data });
  } catch (error) {
    console.error('Testimonials aggregate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to aggregate testimonials',
    });
  }
});

export default router;
