import { SellerProfile, User } from '../models/index.js';
import { createHttpError, verifyAuthToken } from '../utils/apiHelpers.js';

async function loadUserFromHeader(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;

  const token = authHeader.slice(7).trim();
  if (!token) return null;

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch {
    throw createHttpError(401, 'Invalid or expired authentication token.');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw createHttpError(401, 'User account not found.');
  }
  if (user.status === 'blocked') {
    throw createHttpError(403, 'This account is currently blocked.');
  }

  const sellerProfile =
    user.role === 'seller' ? await SellerProfile.findOne({ user_id: user._id }) : null;

  return { user, sellerProfile };
}

/**
 * Requires a valid JWT bearer token on the request.
 */
export async function requireAuth(req, _res, next) {
  try {
    const context = await loadUserFromHeader(req);
    if (!context) {
      return next(createHttpError(401, 'Authentication required. Please sign in.'));
    }
    req.user = context.user;
    req.sellerProfile = context.sellerProfile;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Attaches req.user when a bearer token is present, without failing guest requests.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const context = await loadUserFromHeader(req);
    if (context) {
      req.user = context.user;
      req.sellerProfile = context.sellerProfile;
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Restricts route access to users matching one of the allowed roles.
 */
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(createHttpError(401, 'Authentication required.'));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        createHttpError(403, `Access restricted to roles: ${roles.join(', ')}.`)
      );
    }
    return next();
  };
}
