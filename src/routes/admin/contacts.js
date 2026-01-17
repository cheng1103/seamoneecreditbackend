import express from 'express';
import Contact from '../../models/Contact.js';
import { protect, authorize } from '../../middleware/auth.js';

const router = express.Router();

router.use(protect);

const ALLOWED_STATUSES = ['new', 'read', 'replied', 'archived'];

const buildQuery = ({ status }) => {
  const query = {};
  if (status && status !== 'all') {
    query.status = status;
  }
  return query;
};

const matchesSearch = (contact, term) => {
  const haystacks = [
    contact.name,
    contact.email,
    contact.phone,
    contact.subject,
    contact.message,
  ]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());

  return haystacks.some((value) => value.includes(term));
};

// @route   GET /api/admin/contacts
// @desc    Get contact submissions with pagination
// @access  Admin
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const limitNumber = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const query = buildQuery({ status });
    const searchTerm = search ? String(search).toLowerCase() : '';

    const statusCountsPromise = Contact.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    let contacts;
    let total;

    if (searchTerm) {
      const allContacts = await Contact.find(query)
        .sort({ createdAt: -1 })
        .populate('repliedBy', 'name email')
        .lean({ virtuals: true });

      const filtered = allContacts.filter((contact) => matchesSearch(contact, searchTerm));
      total = filtered.length;
      const start = (pageNumber - 1) * limitNumber;
      contacts = filtered.slice(start, start + limitNumber);
    } else {
      const [docs, count] = await Promise.all([
        Contact.find(query)
          .sort({ createdAt: -1 })
          .skip((pageNumber - 1) * limitNumber)
          .limit(limitNumber)
          .populate('repliedBy', 'name email'),
        Contact.countDocuments(query),
      ]);
      contacts = docs;
      total = count;
    }

    const statusCountsRaw = await statusCountsPromise;
    const statusCounts = ALLOWED_STATUSES.reduce((acc, currentStatus) => {
      const found = statusCountsRaw.find((item) => item._id === currentStatus);
      acc[currentStatus] = found ? found.count : 0;
      return acc;
    }, {});

    res.json({
      success: true,
      data: contacts,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        pages: Math.ceil(total / limitNumber) || 1,
      },
      statusCounts,
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/contacts/:id
// @desc    Get contact details
// @access  Admin
router.get('/:id', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id).populate('repliedBy', 'name email');

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    res.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PATCH /api/admin/contacts/:id
// @desc    Update contact status or reply
// @access  Admin
router.patch('/:id', authorize('super-admin', 'admin', 'editor'), async (req, res) => {
  try {
    const { status, replyMessage } = req.body;
    const updates = {};

    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status value',
        });
      }
      updates.status = status;
    }

    if (typeof replyMessage !== 'undefined') {
      updates.replyMessage = replyMessage;
      if (replyMessage && replyMessage.trim().length > 0) {
        updates.repliedAt = new Date();
        updates.repliedBy = req.admin._id;
        if (!updates.status) {
          updates.status = 'replied';
        }
      } else {
        updates.repliedAt = null;
        updates.repliedBy = null;
      }
    }

    updates.updatedAt = new Date();

    const contact = await Contact.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('repliedBy', 'name email');

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    res.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/admin/contacts/:id
// @desc    Remove contact submission
// @access  Admin
router.delete('/:id', authorize('super-admin', 'admin'), async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    res.json({
      success: true,
      message: 'Contact removed',
    });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
