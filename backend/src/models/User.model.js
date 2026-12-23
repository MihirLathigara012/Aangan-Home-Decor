import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  registerDeleteHook,
  resolveTargetIds,
} from './schemaHelpers.js';

const userSchema = createSchema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address.'],
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password_hash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'seller', 'customer'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'blocked'],
      required: true,
      default: 'active',
    },
  },
  'users'
);

registerDeleteHook(userSchema, async (context, isQuery) => {
  const userIds = await resolveTargetIds(context, isQuery);
  if (userIds.length === 0) return;

  const hasOrders = await mongoose.model('Order').exists({ customer_id: { $in: userIds } });
  if (hasOrders) {
    throw createRestrictDeleteError(
      'Cannot delete user with existing orders; set status to "blocked" instead.'
    );
  }

  await mongoose.model('CartItem').deleteMany({ user_id: { $in: userIds } });
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;
