import crypto from 'crypto';

const algorithm = 'aes-256-gcm';
const rawKey = process.env.ENCRYPTION_KEY || '';
const key = rawKey.length === 64 ? Buffer.from(rawKey, 'hex') : null;

const isEncryptionAvailable = Boolean(key);

export const encryptValue = (value = '') => {
  if (!isEncryptionAvailable || !value) {
    return value;
  }

  try {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    const encrypted = Buffer.concat([cipher.update(String(value), 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, authTag, encrypted]).toString('base64');
  } catch (error) {
    console.error('Encryption error:', error);
    return value;
  }
};

export const decryptValue = (payload = '') => {
  if (!isEncryptionAvailable || !payload || typeof payload !== 'string') {
    return payload;
  }

  try {
    const buffer = Buffer.from(payload, 'base64');
    const iv = buffer.subarray(0, 12);
    const authTag = buffer.subarray(12, 28);
    const encryptedText = buffer.subarray(28);
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encryptedText), decipher.final()]);
    return decrypted.toString('utf8');
  } catch (error) {
    // fallback to original value if decryption fails (backward compatibility)
    return payload;
  }
};

export const encryptObject = (obj) => {
  if (!obj) return obj;
  try {
    return encryptValue(JSON.stringify(obj));
  } catch (error) {
    console.error('Encryption (object) error:', error);
    return obj;
  }
};

export const decryptObject = (payload) => {
  if (!payload) return undefined;
  try {
    const decrypted = decryptValue(payload);
    return typeof decrypted === 'string' ? JSON.parse(decrypted) : decrypted;
  } catch (error) {
    return undefined;
  }
};

const sha256 = (value = '') => {
  if (!value) return undefined;
  return crypto.createHash('sha256').update(value).digest('hex');
};

export const hashEmail = (email = '') => {
  if (!email) return undefined;
  return sha256(email.trim().toLowerCase());
};

export const hashPhone = (phone = '') => {
  if (!phone) return undefined;
  const normalized = phone.replace(/\D/g, '');
  if (!normalized) return undefined;
  return sha256(normalized);
};

export const hashName = (name = '') => {
  if (!name) return undefined;
  const normalized = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!normalized) return undefined;
  return sha256(normalized);
};
