import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  refField,
  registerDeleteHook,
  resolveTargetIds,
} from './schemaHelpers.js';

const sellerProfileSchema = createSchema(
  {
    user_id: refField('User', { unique: true }),
    shop_name: {
      type: String,
      required: true,
      trim: true,
    },
    gst_number: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    // Store encrypted bank account string at application/service boundary.
    bank_account: {
      type: String,
      required: true,
      select: false,
    },
    // Store encrypted IFSC string at application/service boundary.
    ifsc: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      select: false,
    },
    kyc_doc_url: {
      type: String,
      required: true,
      trim: true,
      select: false,
    },
    approval_status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      required: true,
      default: 'pending',
    },
  },
  'seller_profiles'
);

registerDeleteHook(sellerProfileSchema, async (context, isQuery) => {
  const sellerIds = await resolveTargetIds(context, isQuery);
  if (sellerIds.length === 0) return;

  const [hasOrderItems, hasPayouts] = await Promise.all([
    mongoose.model('OrderItem').exists({ seller_id: { $in: sellerIds } }),
    mongoose.model('SellerPayout').exists({ seller_id: { $in: sellerIds } }),
  ]);

  if (hasOrderItems || hasPayouts) {
    throw createRestrictDeleteError(
      'Cannot delete seller_profile with existing order_items or seller_payouts.'
    );
  }
});

const SellerProfile =
  mongoose.models.SellerProfile || mongoose.model('SellerProfile', sellerProfileSchema);

export default SellerProfile;
