import express from 'express';
import Blog from '../../models/Blog.js';
import { protect } from '../../middleware/auth.js';
import { blogValidation, handleValidationErrors } from '../../middleware/validate.js';

const router = express.Router();

const SORTABLE_FIELDS = ['createdAt', 'publishedAt', 'views', 'updatedAt'];

const toArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const normalizeBlogPayload = (payload = {}) => {
  const data = { ...payload };
  if ('tags' in data) {
    data.tags = toArray(data.tags);
  }
  if (data.seo) {
    data.seo = { ...data.seo };
    if ('keywords' in data.seo) {
      data.seo.keywords = toArray(data.seo.keywords);
    }
  }
  return data;
};

const parseNumber = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

// All routes require authentication
router.use(protect);

// @route   GET /api/admin/blogs
// @desc    Get all blogs (admin)
// @access  Admin
router.get('/', async (req, res) => {
  try {
    const page = parseNumber(req.query.page, 1);
    const limit = Math.min(parseNumber(req.query.limit, 20), 100);
    const status = req.query.status;
    const category = req.query.category;
    const search = req.query.search;
    const sortBy = SORTABLE_FIELDS.includes(req.query.sortBy) ? req.query.sortBy : 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    const query = {};

    if (status) {
      query.status = status;
    }
    if (category) {
      query.category = category;
    }
    if (search) {
      const regex = { $regex: search, $options: 'i' };
      query.$or = [
        { 'title.en': regex },
        { 'title.ms': regex },
        { slug: regex },
        { tags: regex },
      ];
    }

    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('author', 'name email'),
      Blog.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: blogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/blogs/:id
// @desc    Get blog by ID
// @access  Admin
router.get('/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('author', 'name email');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    res.json({
      success: true,
      data: blog,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/admin/blogs
// @desc    Create new blog
// @access  Admin
router.post('/', blogValidation, handleValidationErrors, async (req, res) => {
  try {
    const payload = normalizeBlogPayload(req.body);
    const blog = await Blog.create({
      ...payload,
      author: req.admin._id,
    });

    res.status(201).json({
      success: true,
      data: blog,
    });
  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/admin/blogs/:id
// @desc    Update blog
// @access  Admin
router.put('/:id', blogValidation, handleValidationErrors, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    const payload = normalizeBlogPayload(req.body);
    blog.set({ ...payload, updatedAt: new Date() });
    await blog.save();

    res.json({
      success: true,
      data: blog,
    });
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/admin/blogs/:id
// @desc    Delete blog
// @access  Admin
router.delete('/:id', async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found',
      });
    }

    res.json({
      success: true,
      message: 'Blog deleted',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
