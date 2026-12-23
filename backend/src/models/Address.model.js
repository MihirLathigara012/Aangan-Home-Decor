import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  refField,
  registerDeleteHook,
  resolveTargetIds,
} from './schemaHelpers.js';

const addressSchema = createSchema(
  {
    user_id: refField('User'),
    label: {
      type: String,
      required: true,
      trim: true,
    },
    address_line: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
      match: [/^\d{6}$/, 'Pincode must be a 6-digit string.'],
    },
  },
  'addresses'
);

registerDeleteHook(addressSchema, async (context, isQuery) => {
  const addressIds = await resolveTargetIds(context, isQuery);
  if (addressIds.length === 0) return;

  const hasOrders = await mongoose.model('Order').exists({ address_id: { $in: addressIds } });
  if (hasOrders) {
    throw createRestrictDeleteError('Cannot delete address referenced by existing orders.');
  }
});

const Address = mongoose.models.Address || mongoose.model('Address', addressSchema);

export default Address;
