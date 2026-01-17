import rateLimit from 'express-rate-limit';

// General API rate limit
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict limiter for form submissions
export const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 submissions per hour
  message: {
    success: false,
    message: 'Too many submissions, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Login rate limit
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: {
    success: false,
    message: 'Too many login attempts, please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful logins
});

export const LOGIN_IP_MAX = 20;
export const loginIpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: LOGIN_IP_MAX,
  message: {
    success: false,
    message: 'Too many login attempts from this IP. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const ANALYTICS_MAX = 60;
export const analyticsLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: ANALYTICS_MAX, // limit passive beacons
  message: {
    success: false,
    message: 'Too many analytics events from this IP. Please slow down.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
