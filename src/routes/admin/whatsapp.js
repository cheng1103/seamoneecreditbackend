import express from 'express';
import whatsappService from '../../services/whatsapp.js';
import { protect, authorize } from '../../middleware/auth.js';
import Application from '../../models/Application.js';

const router = express.Router();

/**
 * @route   POST /api/admin/whatsapp/send-message
 * @desc    Send a custom WhatsApp message (admin only)
 * @access  Private/Admin
 */
router.post('/send-message', protect, authorize('admin', 'super-admin'), async (req, res) => {
  try {
    const { phone, message } = req.body;

    if (!phone || !message) {
      return res.status(400).json({
        success: false,
        error: 'Phone number and message are required',
      });
    }

    const result = await whatsappService.sendTextMessage(phone, message);

    if (result.success) {
      res.json({
        success: true,
        message: 'WhatsApp message sent successfully',
        data: result.data,
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to send WhatsApp message',
        details: result.error,
      });
    }
  } catch (error) {
    console.error('WhatsApp send message error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

/**
 * @route   POST /api/admin/whatsapp/notify-application/:id
 * @desc    Send application notification via WhatsApp
 * @access  Private/Admin
 */
router.post('/notify-application/:id', protect, authorize('admin', 'super-admin'), async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found',
      });
    }

    const { notificationType, customMessage } = req.body;

    let result;

    switch (notificationType) {
      case 'received':
        result = await whatsappService.sendApplicationReceived(
          application.phone,
          application.fullName,
          application.applicationId,
          application.loanType
        );
        break;

      case 'status_update':
        result = await whatsappService.sendStatusUpdate(
          application.phone,
          application.fullName,
          application.applicationId,
          application.status,
          customMessage
        );
        break;

      case 'document_reminder':
        const missingDocs = req.body.missingDocs || ['IC Copy', 'Payslip', 'Bank Statement'];
        result = await whatsappService.sendDocumentReminder(
          application.phone,
          application.fullName,
          application.applicationId,
          missingDocs
        );
        break;

      case 'approval':
        if (application.status !== 'approved') {
          return res.status(400).json({
            success: false,
            error: 'Application is not approved',
          });
        }
        result = await whatsappService.sendApprovalWelcome(
          application.phone,
          application.fullName,
          application.loanAmount,
          application.monthlyPayment || 0,
          application.tenure
        );
        break;

      case 'custom':
        if (!customMessage) {
          return res.status(400).json({
            success: false,
            error: 'Custom message is required',
          });
        }
        result = await whatsappService.sendTextMessage(application.phone, customMessage);
        break;

      default:
        return res.status(400).json({
          success: false,
          error: 'Invalid notification type',
        });
    }

    if (result.success) {
      // Log the notification
      application.notifications = application.notifications || [];
      application.notifications.push({
        type: notificationType,
        channel: 'whatsapp',
        sentAt: new Date(),
        sentBy: req.admin._id,
        meta: notificationType === 'custom' ? { message: customMessage } : undefined,
      });
      await application.save();

      res.json({
        success: true,
        message: 'WhatsApp notification sent successfully',
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to send WhatsApp notification',
        details: result.error,
      });
    }
  } catch (error) {
    console.error('WhatsApp notify application error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

/**
 * @route   POST /api/admin/whatsapp/bulk-send
 * @desc    Send bulk WhatsApp messages to multiple applications
 * @access  Private/Admin
 */
router.post('/bulk-send', protect, authorize('admin', 'super-admin'), async (req, res) => {
  try {
    const { applicationIds, notificationType, customMessage } = req.body;

    if (!applicationIds || !Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Application IDs are required',
      });
    }

    const applications = await Application.find({ _id: { $in: applicationIds } });

    const results = {
      success: [],
      failed: [],
    };

    for (const application of applications) {
      try {
        let result;

        switch (notificationType) {
          case 'status_update':
            result = await whatsappService.sendStatusUpdate(
              application.phone,
              application.fullName,
              application.applicationId,
              application.status,
              customMessage
            );
            break;

          case 'custom':
            result = await whatsappService.sendTextMessage(application.phone, customMessage);
            break;

          default:
            result = { success: false, error: 'Invalid notification type' };
        }

        if (result.success) {
          results.success.push(application.applicationId);
        } else {
          results.failed.push({ id: application.applicationId, error: result.error });
        }

        // Add delay to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (error) {
        results.failed.push({ id: application.applicationId, error: error.message });
      }
    }

    res.json({
      success: true,
      message: `Sent ${results.success.length} messages, ${results.failed.length} failed`,
      data: results,
    });
  } catch (error) {
    console.error('WhatsApp bulk send error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

export default router;
