import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/konguraja_travels',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminName: process.env.ADMIN_NAME || 'Administrator',
  googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  googleAdminEmails: (process.env.GOOGLE_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || '',
    notifyTo: process.env.ENQUIRY_NOTIFY_TO || '',
  },
};

export function validateRuntimeEnv() {
  if (!process.env.MONGODB_URI) {
    console.warn('[env] MONGODB_URI is not set; falling back to local mongodb://127.0.0.1:27017/konguraja_travels');
  }
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is required in backend/.env');
  }
}
