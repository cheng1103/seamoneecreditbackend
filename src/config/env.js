/**
 * Environment variable validation
 * Validates required environment variables on server startup
 */

const requiredEnvVars = [
  'MONGODB_URI',
  'JWT_SECRET',
  'ENCRYPTION_KEY',
];

const optionalEnvVars = {
  PORT: 5000,
  NODE_ENV: 'development',
  JWT_EXPIRE: '7d',
  FRONTEND_URL: 'http://localhost:3000',
  ADMIN_URL: 'http://localhost:3001',
};

export function validateEnv() {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach((key) => {
      console.error(`   - ${key}`);
    });
    console.error('\nPlease set these variables in your .env file');
    process.exit(1);
  }

  // Set defaults for optional variables
  Object.entries(optionalEnvVars).forEach(([key, defaultValue]) => {
    if (!process.env[key]) {
      process.env[key] = String(defaultValue);
    }
  });

  const encryptionKey = process.env.ENCRYPTION_KEY || '';
  if (!/^[a-fA-F0-9]{64}$/.test(encryptionKey)) {
    console.error('❌ ENCRYPTION_KEY must be a 64-character hexadecimal string generated from 32 random bytes');
    process.exit(1);
  }

  // Validate JWT_SECRET strength in production
  if (process.env.NODE_ENV === 'production') {
    if (process.env.JWT_SECRET.length < 32) {
      console.warn('⚠️  Warning: JWT_SECRET should be at least 32 characters long in production');
    }
  }

  if (process.env.NODE_ENV === 'production' && process.env.WHATSAPP_VERIFY_TOKEN) {
    if (!process.env.WHATSAPP_APP_SECRET) {
      console.error('❌ WHATSAPP_APP_SECRET is required for webhook verification in production');
      process.exit(1);
    }
  }

  console.log('✅ Environment variables validated');
}
