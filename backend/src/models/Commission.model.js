import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  decimalField,
  refField,
  registerDeleteHook,
} from './schemaHelpers.js';

const commissionSchema = createSchema(
  {
    order_item_id: refField('OrderItem', { unique: true }),
    rate_percent: decimalField({ min: 0, max: 100, scale: 2 }),
    amount: decimalField({ min: 0, scale: 2 }),
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      required: true,
      default: 'pending',
    },
    payout_id: refField('SellerPayout', { required: false, defaultValue: null }),
  },
  'commissions'
);

// Section 9: settled payout_id must belong to the same seller as order_item_id.
commissionSchema.pre('validate', async function () {
  if (mongoose.connection.readyState !== 1) return;
  if (!this.payout_id || !this.order_item_id) return;

  const [orderItem, payout] = await Promise.all([
    mongoose.model('OrderItem').findById(this.order_item_id).select('seller_id').lean(),
    mongoose.model('SellerPayout').findById(this.payout_id).select('seller_id').lean(),
  ]);

  if (!orderItem || !payout || String(orderItem.seller_id) !== String(payout.seller_id)) {
    this.invalidate(
      'payout_id',
      'payout_id seller_id must match the seller_id of the associated order_item.'
    );
  }
});

registerDeleteHook(commissionSchema, async () => {
  throw createRestrictDeleteError('Commissions are accounting records and cannot be deleted.');
});

const Commission = mongoose.models.Commission || mongoose.model('Commission', commissionSchema);

export default Commission;
