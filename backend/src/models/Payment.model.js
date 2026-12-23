import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  decimalField,
  decimalToScaledBigInt,
  refField,
  registerDeleteHook,
} from './schemaHelpers.js';

const paymentSchema = createSchema(
  {
    order_id: refField('Order'),
    gateway_ref: {
      type: String,
      default: null,
      trim: true,
    },
    method: {
      type: String,
      enum: ['UPI', 'card', 'netbanking', 'COD'],
      required: true,
    },
    amount: decimalField({ minExclusive: 0, scale: 2 }),
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      required: true,
      default: 'pending',
    },
    refunded_amount: decimalField({ min: 0, scale: 2, defaultValue: '0.00' }),
  },
  'payments'
);

// Enforce unique gateway_ref only when present (allows multiple null COD records).
paymentSchema.index(
  { gateway_ref: 1 },
  { unique: true, partialFilterExpression: { gateway_ref: { $type: 'string' } } }
);

paymentSchema.pre('validate', function () {
  const amountScaled = decimalToScaledBigInt(this.amount, 2);
  const refundedScaled = decimalToScaledBigInt(this.refunded_amount, 2);

  if (amountScaled !== null && refundedScaled !== null && refundedScaled > amountScaled) {
    this.invalidate('refunded_amount', 'refunded_amount cannot exceed payment amount.');
  }
});

registerDeleteHook(paymentSchema, async () => {
  throw createRestrictDeleteError('Payments are accounting records and cannot be deleted.');
});

const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);

export default Payment;
