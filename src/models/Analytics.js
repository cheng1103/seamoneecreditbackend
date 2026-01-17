import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      unique: true,
    },
    pageViews: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    visitorIds: { type: [String], default: [] },
    applications: {
      submitted: { type: Number, default: 0 },
      approved: { type: Number, default: 0 },
      rejected: { type: Number, default: 0 },
    },
    pages: [
      {
        path: String,
        views: { type: Number, default: 0 },
      },
    ],
    sources: [
      {
        source: String, // direct, google, facebook, etc.
        count: { type: Number, default: 0 },
      },
    ],
    devices: {
      desktop: { type: Number, default: 0 },
      mobile: { type: Number, default: 0 },
      tablet: { type: Number, default: 0 },
    },
    browsers: [
      {
        browser: String,
        count: { type: Number, default: 0 },
      },
    ],
    locations: [
      {
        state: String,
        count: { type: Number, default: 0 },
      },
    ],
    events: [
      {
        name: String,
        count: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

analyticsSchema.index({ date: -1 });

// Get or create today's analytics
analyticsSchema.statics.getToday = async function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let analytics = await this.findOne({ date: today });
  if (!analytics) {
    analytics = await this.create({ date: today });
  }
  return analytics;
};

// Track page view (legacy helper)
analyticsSchema.statics.trackPageView = async function (
  path,
  source,
  device,
  browser,
  state,
  visitorId
) {
  const todayDoc = await this.getToday();
  todayDoc.pageViews += 1;

  if (visitorId && !todayDoc.visitorIds.includes(visitorId)) {
    todayDoc.visitorIds.push(visitorId);
    todayDoc.uniqueVisitors += 1;
  }

  const normalizedDevice = ['mobile', 'tablet'].includes((device || '').toLowerCase())
    ? device.toLowerCase()
    : 'desktop';
  if (!todayDoc.devices) {
    todayDoc.devices = { desktop: 0, mobile: 0, tablet: 0 };
  }
  todayDoc.devices[normalizedDevice] = (todayDoc.devices[normalizedDevice] || 0) + 1;

  const incrementListCount = (collection, key, value, countKey = 'count') => {
    if (!value) return;
    const existing = collection.find((item) => item[key] === value);
    if (existing) {
      existing[countKey] = (existing[countKey] || 0) + 1;
    } else {
      collection.push({ [key]: value, [countKey]: 1 });
    }
  };

  todayDoc.pages = todayDoc.pages || [];
  todayDoc.sources = todayDoc.sources || [];
  todayDoc.browsers = todayDoc.browsers || [];
  todayDoc.locations = todayDoc.locations || [];

  if (path) {
    const existingPage = todayDoc.pages.find((item) => item.path === path);
    if (existingPage) {
      existingPage.views = (existingPage.views || 0) + 1;
    } else {
      todayDoc.pages.push({ path, views: 1 });
    }
  }
  incrementListCount(todayDoc.sources, 'source', source, 'count');
  incrementListCount(todayDoc.browsers, 'browser', browser, 'count');
  incrementListCount(todayDoc.locations, 'state', state, 'count');

  await todayDoc.save();
};

const Analytics = mongoose.model('Analytics', analyticsSchema);
export default Analytics;
