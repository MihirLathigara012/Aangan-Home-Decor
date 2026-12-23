import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const DEV_JWT_SECRET = 'aangan_dev_secret_change_in_production';

function getJwtSecret() {
  return process.env.JWT_SECRET?.trim() || DEV_JWT_SECRET;
}

/**
 * Wraps async Express route handlers and forwards errors to Express error middleware.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Creates a typed HTTP error with an explicit status code.
 */
export function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

/**
 * Hashes a plain-text password with bcrypt.
 */
export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

/**
 * Verifies a plain-text password against a stored password_hash.
 */
export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

/**
 * Signs an auth JWT containing user id and role.
 */
export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

/**
 * Verifies an auth JWT and returns its payload.
 */
export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}

/**
 * Converts a Decimal128/number/string to a JavaScript Number for arithmetic totals.
 */
export function toNumber(value) {
  if (value === null || value === undefined) return 0;
  return Number(value.toString());
}

/**
 * Formats a numeric value to fixed-scale decimal string (for Decimal128 storage).
 */
export function toDecimalString(value, scale = 2) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw createHttpError(400, 'Invalid decimal numeric value.');
  }
  return num.toFixed(scale);
}

/**
 * Validates that a string is a valid MongoDB ObjectId.
 */
export function assertObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, `Invalid ${label}.`);
  }
}

/**
 * Encrypts sensitive seller fields (bank_account / ifsc) using AES-256-GCM.
 */
export function encryptSecret(plainText) {
  const key = crypto.createHash('sha256').update(getJwtSecret()).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(String(plainText), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}
