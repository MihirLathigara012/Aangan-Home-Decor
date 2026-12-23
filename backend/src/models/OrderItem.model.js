import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  decimalField,
  intField,
  refField,
  registerDeleteHook,
} from './schemaHelpers.js';

const orderItemSchema = createSchema(
  {
    order_id: refField('Order'),
    variant_id: refField('ProductVariant'),
    seller_id: refField('SellerProfile'),
    design_item_id: refField('DesignItem', { required: false, defaultValue: null }),
    quantity: intField({ min: 1 }),
    unit_price: decimalField({ min: 0, scale: 2 }),
    status: {
      type: String,
      enum: ['pending', 'shipped', 'delivered', 'returned'],
      required: true,
      default: 'pending',
    },
    tracking_number: {
      type: String,
      default: null,
      trim: true,
    },
  },
  'order_items'
);

// Section 9: seller_id must match variant -> product.seller_id.
orderItemSchema.pre('validate', async function () {
  if (mongoose.connection.readyState !== 1) return;
  if (!this.variant_id || !this.seller_id) return;

  const variant = await mongoose
    .model('ProductVariant')
    .findById(this.variant_id)
    .select('product_id')
    .lean();

  if (!variant) {
    this.invalidate('variant_id', 'Referenced product_variant does not exist.');
    return;
  }

  const product = await mongoose
    .model('Product')
    .findById(variant.product_id)
    .select('seller_id')
    .lean();

  if (!product || String(product.seller_id) !== String(this.seller_id)) {
    this.invalidate(
      'seller_id',
      'seller_id must match the seller of the referenced product_variant.'
    );
  }
});

registerDeleteHook(orderItemSchema, async () => {
  throw createRestrictDeleteError('Order items are accounting records and cannot be deleted.');
});

const OrderItem = mongoose.models.OrderItem || mongoose.model('OrderItem', orderItemSchema);

export default OrderItem;
