// Lightweight sanitiser to strip Mongo operators without mutating legitimate values.
export const sanitizeBody = (req, res, next) => {
  if (req.body) {
    sanitizeObject(req.body);
  }
  if (req.query) {
    sanitizeObject(req.query);
  }
  if (req.params) {
    sanitizeObject(req.params);
  }
  next();
};

const sanitizeObject = (obj) => {
  if (typeof obj !== 'object' || obj === null) {
    return;
  }

  for (const key of Object.keys(obj)) {
    // Remove MongoDB operators (keys that start with $ or contain a dot)
    if (key.startsWith('$') || key.includes('.')) {
      delete obj[key];
      continue;
    }

    const value = obj[key];
    if (typeof value === 'object') {
      sanitizeObject(value);
    } else if (typeof value === 'string') {
      obj[key] = value.trim();
    }
  }
};

// Sanitize user input for HTML (prevent XSS)
export const escapeHtml = (str) => {
  if (typeof str !== 'string') return str;
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};
