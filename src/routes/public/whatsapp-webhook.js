import express from 'express';
import crypto from 'crypto';

const router = express.Router();
const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
const appSecret = process.env.WHATSAPP_APP_SECRET;

const getSignature = (req) =>
  typeof req.headers['x-hub-signature-256'] === 'string'
    ? req.headers['x-hub-signature-256']
    : '';

const verifySignature = (req) => {
  if (!appSecret) return false;
  const signatureHeader = getSignature(req);
  const [algo, signature] = signatureHeader.split('=');
  if (algo !== 'sha256' || !signature) return false;
  if (!/^[0-9a-f]+$/i.test(signature)) return false;
  const rawBody = req.rawBody;
  if (!rawBody || !Buffer.isBuffer(rawBody)) return false;
  const digest = crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');
  if (digest.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(digest, 'hex'), Buffer.from(signature, 'hex'));
};

/**
 * @route   POST /api/whatsapp/webhook
 * @desc    WhatsApp webhook for receiving messages and status updates
 * @access  Public (verified by WhatsApp)
 */
router.post('/', async (req, res) => {
  try {
    if (!verifyToken) {
      return res.status(500).json({ success: false, message: 'Webhook not configured' });
    }
    if (!appSecret) {
      if (process.env.NODE_ENV === 'production') {
        return res.status(500).json({ success: false, message: 'Webhook secret not configured' });
      }
      console.warn('WhatsApp webhook app secret is missing. Signature verification skipped.');
    } else if (!verifySignature(req)) {
      return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
    }

    const { body } = req;

    if (process.env.NODE_ENV !== 'production') {
      console.info('WhatsApp webhook received', {
        object: body.object,
        entries: body.entry?.length || 0,
      });
    }

    // Handle different webhook types
    if (body.object === 'whatsapp_business_account') {
      body.entry?.forEach((entry) => {
        entry.changes?.forEach((change) => {
          if (change.field === 'messages') {
            const messages = change.value?.messages;
            if (messages) {
              messages.forEach((message) => {
                // Handle incoming messages
                // TODO: route incoming messages to a secure handler/queue
              });
            }

            const statuses = change.value?.statuses;
            if (statuses) {
              statuses.forEach((status) => {
                // Handle message status updates (sent, delivered, read)
                if (process.env.NODE_ENV !== 'production') {
                  console.info('WhatsApp message status', {
                    id: status.id,
                    status: status.status,
                  });
                }
              });
            }
          }
        });
      });
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('WhatsApp webhook error:', error);
    res.status(500).json({ success: false });
  }
});

/**
 * @route   GET /api/whatsapp/webhook
 * @desc    WhatsApp webhook verification
 * @access  Public
 */
router.get('/', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (!verifyToken) {
    return res.sendStatus(500);
  }

  if (mode && token) {
    if (mode === 'subscribe' && token === verifyToken) {
      console.log('WhatsApp webhook verified');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
});

export default router;
