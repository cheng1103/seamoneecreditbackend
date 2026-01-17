import express from 'express';
import Analytics from '../../models/Analytics.js';
import Application from '../../models/Application.js';
import { protect } from '../../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/admin/analytics/overview
// @desc    Get analytics overview
// @access  Admin
router.get('/overview', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const last30Days = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get application stats
    const [
      totalApplications,
      pendingApplications,
      approvedApplications,
      todayApplications,
      thisMonthApplications,
    ] = await Promise.all([
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' }),
      Application.countDocuments({ status: 'approved' }),
      Application.countDocuments({ createdAt: { $gte: today } }),
      Application.countDocuments({ createdAt: { $gte: thisMonth } }),
    ]);

    // Get analytics data
    const [recentAnalytics, analyticsTotals, todayAnalytics] = await Promise.all([
      Analytics.find({ date: { $gte: last30Days } }),
      Analytics.aggregate([
        {
          $group: {
            _id: null,
            totalPageViews: { $sum: '$pageViews' },
            totalVisitors: { $sum: '$uniqueVisitors' },
          },
        },
      ]),
      Analytics.findOne({ date: today }),
    ]);

    const thisMonthVisitors = recentAnalytics.reduce((sum, doc) => {
      return doc.date >= thisMonth ? sum + (doc.uniqueVisitors || 0) : sum;
    }, 0);
    const thisMonthPageViews = recentAnalytics.reduce((sum, doc) => {
      return doc.date >= thisMonth ? sum + (doc.pageViews || 0) : sum;
    }, 0);

    const totalVisitors = analyticsTotals[0]?.totalVisitors || 0;
    const totalPageViews = analyticsTotals[0]?.totalPageViews || 0;

    res.json({
      success: true,
      data: {
        applications: {
          total: totalApplications,
          pending: pendingApplications,
          approved: approvedApplications,
          today: todayApplications,
          thisMonth: thisMonthApplications,
        },
        visitors: {
          total: totalVisitors,
          today: todayAnalytics?.uniqueVisitors || 0,
          thisMonth: thisMonthVisitors,
        },
        pageViews: {
          total: totalPageViews,
          today: todayAnalytics?.pageViews || 0,
          thisMonth: thisMonthPageViews,
        },
      },
    });
  } catch (error) {
    console.error('Get analytics overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/analytics/visitors
// @desc    Get visitor statistics
// @access  Admin
router.get('/visitors', async (req, res) => {
  try {
    const { period = '30d' } = req.query;

    let startDate;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (period) {
      case '7d':
        startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const analyticsData = await Analytics.find({
      date: { $gte: startDate },
    }).sort({ date: 1 });

    res.json({
      success: true,
      data: analyticsData.map((item) => ({
        date: item.date,
        visitors: item.uniqueVisitors || 0,
        pageViews: item.pageViews || 0,
      })),
    });
  } catch (error) {
    console.error('Get visitor stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/analytics/conversions
// @desc    Get conversion statistics
// @access  Admin
router.get('/conversions', async (req, res) => {
  try {
    const { period = '30d' } = req.query;

    let startDate;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (period) {
      case '7d':
        startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get application conversion data
    const applicationsByDate = await Application.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          total: { $sum: 1 },
          approved: {
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      data: applicationsByDate.map((item) => ({
        date: item._id,
        applications: item.total,
        approved: item.approved,
        conversionRate:
          item.total > 0 ? Number(((item.approved / item.total) * 100).toFixed(1)) : 0,
      })),
    });
  } catch (error) {
    console.error('Get conversion stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
