import crypto from 'crypto';

export const CSRF_COOKIE_NAME = 'smc_admin_csrf';
const secureCookie = process.env.NODE_ENV === 'production';
const sameSite = 'strict';

const CSRF_SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

export const generateCsrfToken = () => crypto.randomBytes(32).toString('hex');

export const attachCsrfToken = (res) => {
  const token = generateCsrfToken();
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: secureCookie,
    sameSite,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.setHeader('x-csrf-token', token);
  return token;
};

export const clearCsrfToken = (res) => {
  res.cookie(CSRF_COOKIE_NAME, '', {
    httpOnly: false,
    secure: secureCookie,
    sameSite,
    path: '/',
    expires: new Date(0),
  });
};

export const csrfProtection = (req, res, next) => {
  if (!req.cookies?.[CSRF_COOKIE_NAME]) {
    attachCsrfToken(res);
  }
  if (CSRF_SAFE_METHODS.includes(req.method)) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({
      success: false,
      message: 'Invalid CSRF token',
    });
  }

  return next();
};
