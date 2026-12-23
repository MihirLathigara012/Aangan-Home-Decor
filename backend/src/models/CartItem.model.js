import mongoose from 'mongoose';
import { createSchema, intField, refField } from './schemaHelpers.js';

const cartItemSchema = createSchema(
  {
    user_id: refField('User'),
    variant_id: refField('ProductVariant'),
    quantity: intField({ min: 1 }),
    design_item_id: refField('DesignItem', { required: false, defaultValue: null }),
  },
  'cart_items'
);

cartItemSchema.index({ user_id: 1, variant_id: 1 }, { unique: true });

const CartItem = mongoose.models.CartItem || mongoose.model('CartItem', cartItemSchema);

export default CartItem;
