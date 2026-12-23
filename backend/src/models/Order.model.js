import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  decimalField,
  refField,
  registerDeleteHook,
} from './schemaHelpers.js';

const orderSchema = createSchema(
  {
    customer_id: refField('User'),
    address_id: refField('Address'),
    ship_address_line: {
      type: String,
      required: true,
      trim: true,
    },
    ship_city: {
      type: String,
      required: true,
      trim: true,
    },
    ship_state: {
      type: String,
      required: true,
      trim: true,
    },
    ship_pincode: {
      type: String,
      required: true,
      trim: true,
      match: [/^\d{6}$/, 'Shipping pincode must be a 6-digit string.'],
    },
    total_amount: decimalField({ min: 0, scale: 2 }),
    status: {
      type: String,
      enum: ['placed', 'completed', 'cancelled'],
      required: true,
      default: 'placed',
    },
  },
  'orders'
);

// Section 9: address_id must belong to customer_id, and ship_* snapshot cannot change once saved.
orderSchema.pre('validate', async function () {
  if (!this.isNew) {
    const immutableFields = ['ship_address_line', 'ship_city', 'ship_state', 'ship_pincode'];
    for (const field of immutableFields) {
      if (this.isModified(field)) {
        this.invalidate(field, `${field} is an immutable order snapshot and cannot be changed.`);
      }
    }
  }

  if (mongoose.connection.readyState === 1 && this.address_id && this.customer_id) {
    const ownsAddress = await mongoose
      .model('Address')
      .exists({ _id: this.address_id, user_id: this.customer_id });
    if (!ownsAddress) {
      this.invalidate('address_id', 'address_id must belong to customer_id.');
    }
  }
});

registerDeleteHook(orderSchema, async () => {
  throw createRestrictDeleteError(
    'Orders are accounting records and cannot be deleted; set status to "cancelled" instead.'
  );
});

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

export default Order;
