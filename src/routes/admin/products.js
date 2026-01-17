import express from 'express';
import Product from '../../models/Product.js';
import { protect } from '../../middleware/auth.js';

const router = express.Router();
const ALLOWED_INTEREST_TYPES = ['flat', 'reducing'];

const normalizeInterestRate = (interestRate = {}) => {
  if (!interestRate || typeof interestRate !== 'object') {
    return null;
  }
  const min = Number.isFinite(Number(interestRate.min)) ? Number(interestRate.min) : undefined;
  const max = Number.isFinite(Number(interestRate.max)) ? Number(interestRate.max) : undefined;
  const rateType = ALLOWED_INTEREST_TYPES.includes(interestRate.type) ? interestRate.type : undefined;
  const normalized = {
    ...(min !== undefined ? { min } : {}),
    ...(max !== undefined ? { max } : {}),
    ...(rateType ? { type: rateType } : {}),
  };
  return Object.keys(normalized).length ? normalized : null;
};

const buildProductPayload = (body = {}) => {
  const payload = { ...body };
  if (payload.interestRate) {
    const normalized = normalizeInterestRate(payload.interestRate);
    if (normalized) {
      payload.interestRate = normalized;
    } else {
      delete payload.interestRate;
    }
  }
  return payload;
};

// All routes require authentication
router.use(protect);

// @route   GET /api/admin/products
// @desc    Get all products
// @access  Admin
router.get('/', async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ order: 1, createdAt: -1 });

    res.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/products/:id
// @desc    Get product by ID
// @access  Admin
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/admin/products
// @desc    Create new product
// @access  Admin
router.post('/', async (req, res) => {
  try {
    const payload = buildProductPayload(req.body);
    const product = await Product.create(payload);

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/admin/products/:id
// @desc    Update product
// @access  Admin
router.put('/:id', async (req, res) => {
  try {
    const payload = buildProductPayload(req.body);
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { ...payload, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/admin/products/:id
// @desc    Delete product
// @access  Admin
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      message: 'Product deleted',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
