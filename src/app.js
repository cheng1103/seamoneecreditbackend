import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import corsOptions from './config/cors.js';
import routes from './routes/index.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { sanitizeBody } from './middleware/sanitize.js';

const app = express();

// Trust proxy (needed for accurate req.ip & rate limiting behind reverse proxies)
app.set('trust proxy', 1);

const withOriginVariants = (value) => {
  if (!value) return [];
  const trimmed = value.trim().replace(/\/+$/, '');
  if (!trimmed) return [];
  return [trimmed, `${trimmed}/`];
};

const allowedConnectSrc = Array.from(
  new Set([
    "'self'",
    ...(process.env.NODE_ENV !== 'production'
      ? ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002']
      : []),
    ...withOriginVariants(process.env.FRONTEND_URL),
    ...withOriginVariants(process.env.ADMIN_URL),
  ].filter(Boolean))
);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: allowedConnectSrc,
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS
app.use(cors(corsOptions));

// Body parser
app.use(express.json({
  limit: '10mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  },
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// Sanitize request body
app.use(sanitizeBody);

// Rate limiting
app.use('/api', apiLimiter);

// API routes
app.use('/api', routes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);

  // CORS error
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: 'CORS not allowed',
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors,
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      message: 'Duplicate field value',
    });
  }

  // Default error
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Server error',
  });
});

export default app;
