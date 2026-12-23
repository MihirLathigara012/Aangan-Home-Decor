import { Address, SellerProfile, User } from '../models/index.js';
import {
  assertObjectId,
  asyncHandler,
  createHttpError,
  encryptSecret,
  hashPassword,
  signAuthToken,
  verifyPassword,
} from '../utils/apiHelpers.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role = 'customer', sellerProfile } = req.body;

  if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
    throw createHttpError(400, 'Name, email, phone, and password are required.');
  }
  if (!['customer', 'seller'].includes(role)) {
    throw createHttpError(400, 'Registration role must be customer or seller.');
  }
  if (String(password).length < 6) {
    throw createHttpError(400, 'Password must be at least 6 characters.');
  }

  const password_hash = await hashPassword(password);

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    password_hash,
    role,
    status: 'active',
  });

  let createdSellerProfile = null;
  if (role === 'seller' && sellerProfile?.shop_name && sellerProfile?.gst_number) {
    createdSellerProfile = await SellerProfile.create({
      user_id: user._id,
      shop_name: sellerProfile.shop_name.trim(),
      gst_number: sellerProfile.gst_number.trim().toUpperCase(),
      bank_account: encryptSecret(sellerProfile.bank_account || '000000000000'),
      ifsc: encryptSecret((sellerProfile.ifsc || 'HDFC0000001').toUpperCase()),
      kyc_doc_url: sellerProfile.kyc_doc_url || '/uploads/kyc/pending-kyc.pdf',
      approval_status: 'pending',
    });
  }

  const safeUser = await User.findById(user._id);
  const token = signAuthToken(safeUser);

  res.status(201).json({
    success: true,
    token,
    user: safeUser,
    sellerProfile: createdSellerProfile,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, email, password } = req.body;
  const loginValue = (identifier || email || '').trim();

  if (!loginValue || !password) {
    throw createHttpError(400, 'Email or phone and password are required.');
  }

  const query = loginValue.includes('@')
    ? { email: loginValue.toLowerCase() }
    : { phone: loginValue };

  const user = await User.findOne(query).select('+password_hash');
  if (!user) {
    throw createHttpError(401, 'Invalid credentials.');
  }
  if (user.status === 'blocked') {
    throw createHttpError(403, 'Your account has been blocked by an administrator.');
  }

  const matches = await verifyPassword(password, user.password_hash);
  if (!matches) {
    throw createHttpError(401, 'Invalid credentials.');
  }

  const safeUser = await User.findById(user._id);
  const [addresses, sellerProfile] = await Promise.all([
    Address.find({ user_id: user._id }).sort({ created_at: -1 }),
    user.role === 'seller' ? SellerProfile.findOne({ user_id: user._id }) : null,
  ]);

  const token = signAuthToken(safeUser);

  res.status(200).json({
    success: true,
    token,
    user: safeUser,
    sellerProfile,
    addresses,
  });
});

export const getCurrentProfile = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user_id: req.user._id }).sort({ created_at: -1 });
  res.status(200).json({
    success: true,
    user: req.user,
    sellerProfile: req.sellerProfile,
    addresses,
  });
});

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user_id: req.user._id }).sort({ created_at: -1 });
  res.status(200).json({ success: true, addresses });
});

export const createAddress = asyncHandler(async (req, res) => {
  const { label, address_line, city, state, pincode } = req.body;
  const address = await Address.create({
    user_id: req.user._id,
    label,
    address_line,
    city,
    state,
    pincode,
  });
  res.status(201).json({ success: true, address });
});

export const updateAddress = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'address ID');
  const address = await Address.findOne({ _id: req.params.id, user_id: req.user._id });
  if (!address) {
    throw createHttpError(404, 'Address not found.');
  }

  const updatable = ['label', 'address_line', 'city', 'state', 'pincode'];
  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      address[field] = req.body[field];
    }
  }
  await address.save();

  res.status(200).json({ success: true, address });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'address ID');
  const address = await Address.findOne({ _id: req.params.id, user_id: req.user._id });
  if (!address) {
    throw createHttpError(404, 'Address not found.');
  }

  await address.deleteOne();
  res.status(200).json({ success: true, message: 'Address deleted.' });
});
