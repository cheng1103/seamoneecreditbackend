import 'dotenv/config';
import app from './app.js';
import connectDB from './config/database.js';
import { validateEnv } from './config/env.js';
import './services/notificationHandlers.js';

// Validate environment variables
validateEnv();

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║     SeaMoneeCredit API Server                 ║
╠═══════════════════════════════════════════════╣
║  Environment: ${process.env.NODE_ENV || 'development'}
║  Port: ${PORT}
║  API: http://localhost:${PORT}/api
╚═══════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});
