import express from 'express';
import Blog from '../../models/Blog.js';

const router = express.Router();

// @route   GET /api/blogs
// @desc    Get all published blogs
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, category } = req.query;

    const query = { status: 'published' };
    if (category) {
      query.category = category;
    }

    const blogs = await Blog.find(query)
      .select('-content -__v') // Exclude full content in list
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Blog.countDocuments(query);

    res.json({
      success: true,
      data: blogs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/blogs/recent
// @desc    Get recent blogs for homepage
// @access  Public
router.get('/recent', async (req, res) => {
  try {
    const blogs = await Blog.find({ status: 'published' })
      .select('title slug excerpt featuredImage category publishedAt')
      .sort({ publishedAt: -1 })
      .limit(3);

    res.json({
      success: true,
      data: blogs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/blogs/:slug
// @desc    Get blog by slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      { slug: req.params.slug, status: 'published' },
      { $inc: { views: 1 } }, // Increment views
      { new: true }
    ).select('-__v');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
    }

    // Get related posts
    const related = await Blog.find({
      _id: { $ne: blog._id },
      status: 'published',
      category: blog.category,
    })
      .select('title slug excerpt featuredImage publishedAt')
      .sort({ publishedAt: -1 })
      .limit(3);

    res.json({
      success: true,
      data: blog,
      related,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
