import express from 'express';
import Application from '../../models/Application.js';
import { protect, authorize } from '../../middleware/auth.js';
import { trackApplicationStatus } from '../../services/analytics.js';
import { hashEmail, hashName, hashPhone } from '../../utils/encryption.js';

const router = express.Router();

const normalizeApplication = (doc) => {
  if (!doc) return doc;
  const model = typeof doc.toObject === 'function' ? doc : Application.hydrate(doc);
  return model.toObject({ virtuals: true });
};
const normalizeApplications = (list) => {
  if (Array.isArray(list)) {
    return list.map((app) => normalizeApplication(app));
  }
  return normalizeApplication(list);
};

const SORTABLE_FIELDS = [
  'createdAt',
  'updatedAt',
  'loanAmount',
  'status',
  'loanType',
  'processedAt',
  'applicationId',
];

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildSearchFilter = (rawSearch = '') => {
  const trimmed = rawSearch.trim();
  if (!trimmed) {
    return {};
  }

  const normalized = trimmed.toLowerCase();
  const orConditions = [];

  const anchoredRegex = new RegExp(`^${escapeRegex(normalized)}`, 'i');
  const looseRegex = new RegExp(escapeRegex(normalized), 'i');

  if (/^smc-[a-z0-9-]+$/i.test(trimmed)) {
    orConditions.push({ applicationId: trimmed.toUpperCase() });
  } else if (trimmed.length >= 3) {
    orConditions.push({ applicationId: anchoredRegex });
  }

  if (trimmed.length >= 3) {
    orConditions.push(
      { fullName: looseRegex },
      { loanType: anchoredRegex },
      { status: anchoredRegex },
      { source: anchoredRegex },
    );
  }

  if (normalized.includes('@')) {
    const emailHash = hashEmail(normalized);
    if (emailHash) {
      orConditions.push({ emailHash });
    }
  }

  const digits = normalized.replace(/\D/g, '');
  if (digits.length >= 6) {
    const phoneHash = hashPhone(digits);
    if (phoneHash) {
      orConditions.push({ phoneHash });
    }
  }

  if (trimmed.length >= 3) {
    const nameHash = hashName(trimmed);
    if (nameHash) {
      orConditions.push({ nameHash });
    }
  }

  return orConditions.length ? { $or: orConditions } : {};
};

const buildSort = (sortBy = 'createdAt', sortOrder = 'desc') => {
  const safeField = SORTABLE_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
  const direction = sortOrder === 'asc' ? 1 : -1;
  return {
    sortField: safeField,
    sortDirection: direction,
    sortStage: { [safeField]: direction, _id: direction },
  };
};

// All routes require authentication
router.use(protect);

// @route   GET /api/admin/applications/stats/overview
// @desc    Get application statistics
// @access  Admin
// IMPORTANT: This route must be defined BEFORE /:id routes
router.get('/stats/overview', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    const [
      totalCount,
      pendingCount,
      todayCount,
      thisMonthCount,
      lastMonthCount,
    ] = await Promise.all([
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' }),
      Application.countDocuments({ createdAt: { $gte: today } }),
      Application.countDocuments({ createdAt: { $gte: thisMonth } }),
      Application.countDocuments({
        createdAt: { $gte: lastMonth, $lt: thisMonth },
      }),
    ]);

    res.json({
      success: true,
      data: {
        total: totalCount,
        pending: pendingCount,
        today: todayCount,
        thisMonth: thisMonthCount,
        lastMonth: lastMonthCount,
        growth: lastMonthCount > 0
          ? (((thisMonthCount - lastMonthCount) / lastMonthCount) * 100).toFixed(1)
          : 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/applications
// @desc    Get all applications
// @access  Admin
router.get('/', async (req, res) => {
  try {
    const {
      page = '1',
      limit = '20',
      status,
      loanType,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      dedupe = 'true',
    } = req.query;

    const pageParam = Array.isArray(page) ? page[0] : page;
    const limitParam = Array.isArray(limit) ? limit[0] : limit;
    const statusParam = Array.isArray(status) ? status[0] : status;
    const loanTypeParam = Array.isArray(loanType) ? loanType[0] : loanType;
    const searchParam = Array.isArray(search) ? search[0] : search;
    const sortByParam = Array.isArray(sortBy) ? sortBy[0] : sortBy;
    const sortOrderParam = Array.isArray(sortOrder) ? sortOrder[0] : sortOrder;
    const dedupeParam = Array.isArray(dedupe) ? dedupe[0] : dedupe;

    const matchQuery = {
      ...(statusParam ? { status: statusParam } : {}),
      ...(loanTypeParam ? { loanType: loanTypeParam } : {}),
      ...buildSearchFilter(searchParam || ''),
    };

    const pageNumber = Math.max(parseInt(pageParam, 10) || 1, 1);
    const limitNumber = Math.min(Math.max(parseInt(limitParam, 10) || 20, 1), 200);
    const shouldDedupe = dedupeParam !== 'false';
    const { sortField, sortDirection, sortStage } = buildSort(sortByParam, sortOrderParam);
    const sort = { [sortField]: sortDirection };

    let total = 0;
    let applications = [];
    let statusCountsMap = {};

    if (shouldDedupe) {
      const basePipeline = [
        { $match: matchQuery },
        {
          $addFields: {
            dedupeKey: {
              $ifNull: [
                '$phoneHash',
                {
                  $ifNull: [
                    '$emailHash',
                    { $ifNull: ['$nameHash', '$_id'] },
                  ],
                },
              ],
            },
          },
        },
        { $sort: sortStage },
        { $group: { _id: '$dedupeKey', doc: { $first: '$$ROOT' } } },
        { $replaceRoot: { newRoot: '$doc' } },
      ];

      const paginatedPipeline = [
        ...basePipeline,
        { $sort: sortStage },
        { $skip: (pageNumber - 1) * limitNumber },
        { $limit: limitNumber },
      ];

      const [docs, totalResult, statusCountsAgg] = await Promise.all([
        Application.aggregate(paginatedPipeline),
        Application.aggregate([...basePipeline, { $count: 'total' }]),
        Application.aggregate([
          ...basePipeline,
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
      ]);

      const hydrated = docs.map((doc) => Application.hydrate(doc));
      const populated = await Application.populate(hydrated, { path: 'processedBy', select: 'name email' });
      applications = normalizeApplications(populated);
      total = totalResult[0]?.total || 0;
      statusCountsMap = statusCountsAgg.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {});
    } else {
      const [docs, totalCount, statusCountsAgg] = await Promise.all([
        Application.find(matchQuery)
          .sort(sort)
          .skip((pageNumber - 1) * limitNumber)
          .limit(limitNumber)
          .populate('processedBy', 'name email'),
        Application.countDocuments(matchQuery),
        Application.aggregate([
          { $match: matchQuery },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
      ]);

      applications = normalizeApplications(docs);
      total = totalCount;
      statusCountsMap = statusCountsAgg.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {});
    }

    res.json({
      success: true,
      data: applications,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        pages: Math.ceil(total / limitNumber) || 1,
      },
      statusCounts: statusCountsMap,
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/applications/:id
// @desc    Get application by ID
// @access  Admin
router.get('/:id', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('processedBy', 'name email')
      .populate('notifications.sentBy', 'name email');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Add extra data for display
    const data = application.toObject();
    if (Array.isArray(data.notifications)) {
      data.notifications = data.notifications
        .map((notification) => ({
          ...notification,
          sentAt: notification.sentAt || notification.createdAt,
        }))
        .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
    }
    if (application.icNumber) {
      data.icNumberMasked = application.getMaskedIC();
    }
    // Generate WhatsApp link for easy contact
    data.whatsappLink = application.getWhatsAppLink();

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/admin/applications/:id/contact
// @desc    Mark application as contacted and get WhatsApp link
// @access  Admin
router.post('/:id/contact', async (req, res) => {
  try {
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      {
        status: 'contacted',
        contactedAt: new Date(),
        processedBy: req.admin._id,
      },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    res.json({
      success: true,
      data: {
        whatsappLink: application.getWhatsAppLink(),
        application,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PATCH /api/admin/applications/:id
// @desc    Update application status
// @access  Admin
router.patch('/:id', async (req, res) => {
  try {
    const { status, notes, rejectionReason } = req.body;

    const existing = await Application.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    const updateData = {
      processedBy: req.admin._id,
      processedAt: new Date(),
    };

    if (status) updateData.status = status;
    if (notes) updateData.notes = notes;
    if (rejectionReason) updateData.rejectionReason = rejectionReason;

    const application = await Application.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (status && status !== existing.status) {
      await trackApplicationStatus(status);
    }

    res.json({
      success: true,
      data: application,
    });
  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/admin/applications/:id
// @desc    Delete application
// @access  Super Admin
router.delete('/:id', authorize('super-admin'), async (req, res) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    res.json({
      success: true,
      message: 'Application deleted',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
