import express from 'express';
import Contact from '../../models/Contact.js';
import { contactValidation, handleValidationErrors } from '../../middleware/validate.js';
import { formLimiter } from '../../middleware/rateLimit.js';
import { enqueueNotification } from '../../services/notificationQueue.js';
import { getClientIp } from '../../utils/request.js';

const router = express.Router();

// @route   POST /api/contact
// @desc    Submit contact form
// @access  Public
router.post(
  '/',
  formLimiter,
  contactValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      const { name, phone, email, subject, message } = req.body;

      const contact = await Contact.create({
        name,
        phone,
        email,
        subject,
        message,
        ipAddress: getClientIp(req),
      });

      try {
        await enqueueNotification('contact.submitted', {
          contact: contact.toObject(),
        });
      } catch (queueError) {
        console.error('Queue enqueue (contact.submitted) failed:', queueError);
      }

      res.status(201).json({
        success: true,
        message: 'Message sent successfully. We will contact you soon.',
      });
    } catch (error) {
      console.error('Contact form error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send message. Please try again.',
      });
    }
  }
);

export default router;
