import express from 'express';
import Admin from '../../models/Admin.js';
import { loginValidation, passwordChangeValidation, handleValidationErrors } from '../../middleware/validate.js';
import { loginLimiter, loginIpLimiter } from '../../middleware/rateLimit.js';
import { protect } from '../../middleware/auth.js';
import { attachCsrfToken, clearCsrfToken, csrfProtection } from '../../middleware/csrf.js';

const router = express.Router();

// @route   POST /api/admin/auth/login
// @desc    Admin login
// @access  Public
router.post(
  '/login',
  loginIpLimiter,
  loginLimiter,
  loginValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      const { username, password } = req.body;
      const normalizedUsername = String(username || '').trim().toLowerCase();

      // Find admin by username
      const admin = await Admin.findOne({ username: normalizedUsername }).select('+password');

      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
        });
      }

      // Check if account is locked
      if (admin.isLocked()) {
        return res.status(423).json({
          success: false,
          message: 'Account is temporarily locked. Please try again later.',
        });
      }

      // Check if account is active
      if (!admin.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account is deactivated',
        });
      }

      // Check password
      const isMatch = await admin.comparePassword(password);

      if (!isMatch) {
        await admin.incLoginAttempts();
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
        });
      }

      // Reset login attempts on successful login
      await admin.updateOne({
        $set: { lastLogin: new Date() },
        $unset: { loginAttempts: 1, lockUntil: 1 },
      });

      // Generate token
      const token = admin.generateToken();

      // Set cookie
      const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      };

      res.cookie('token', token, cookieOptions);
      const csrfToken = attachCsrfToken(res);

      res.json({
        success: true,
        data: {
          token,
          admin: {
            id: admin._id,
            username: admin.username,
            name: admin.name,
            email: admin.email,
            role: admin.role,
          },
          csrfToken,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error',
      });
    }
  }
);

// @route   POST /api/admin/auth/logout
// @desc    Admin logout
// @access  Private
router.post('/logout', protect, csrfProtection, async (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    expires: new Date(0),
  });
  clearCsrfToken(res);

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

// @route   GET /api/admin/auth/me
// @desc    Get current admin
// @access  Private
router.get('/me', protect, async (req, res) => {
  res.json({
    success: true,
    data: {
      id: req.admin._id,
      username: req.admin.username,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      avatar: req.admin.avatar,
    },
  });
});

// @route   PUT /api/admin/auth/password
// @desc    Change password
// @access  Private
router.put(
  '/password',
  protect,
  csrfProtection,
  passwordChangeValidation,
  handleValidationErrors,
  async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from the current password',
      });
    }

    const admin = await Admin.findById(req.admin._id).select('+password');

    // Check current password
    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    // Update password
    admin.password = newPassword;
    await admin.save();

    // Generate new token
    const token = admin.generateToken();

    res.json({
      success: true,
      message: 'Password changed successfully',
      token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
