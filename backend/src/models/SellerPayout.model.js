import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  decimalField,
  refField,
  registerDeleteHook,
} from './schemaHelpers.js';

const sellerPayoutSchema = createSchema(
  {
    seller_id: refField('SellerProfile'),
    amount: decimalField({ min: 0, scale: 2 }),
    status: {
      type: String,
      enum: ['pending', 'paid'],
      required: true,
      default: 'pending',
    },
    bank_ref: {
      type: String,
      default: null,
      trim: true,
    },
    paid_at: {
      type: Date,
      default: null,
    },
  },
  'seller_payouts'
);

// Enforce unique bank_ref only when populated (allows multiple pending payouts with null).
sellerPayoutSchema.index(
  { bank_ref: 1 },
  { unique: true, partialFilterExpression: { bank_ref: { $type: 'string' } } }
);

registerDeleteHook(sellerPayoutSchema, async () => {
  throw createRestrictDeleteError('Seller payouts are accounting records and cannot be deleted.');
});

const SellerPayout =
  mongoose.models.SellerPayout || mongoose.model('SellerPayout', sellerPayoutSchema);

export default SellerPayout;
