import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  decimalField,
  intField,
  refField,
  registerDeleteHook,
  resolveTargetIds,
} from './schemaHelpers.js';

const productVariantSchema = createSchema(
  {
    product_id: refField('Product'),
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    size: {
      type: String,
      default: null,
      trim: true,
    },
    colour: {
      type: String,
      default: null,
      trim: true,
    },
    price: decimalField({ min: 0, scale: 2 }),
    stock: intField({ min: 0 }),
  },
  'product_variants'
);

registerDeleteHook(productVariantSchema, async (context, isQuery) => {
  const variantIds = await resolveTargetIds(context, isQuery);
  if (variantIds.length === 0) return;

  const hasOrderItems = await mongoose
    .model('OrderItem')
    .exists({ variant_id: { $in: variantIds } });
  if (hasOrderItems) {
    throw createRestrictDeleteError(
      'Cannot delete product_variant referenced by existing order_items.'
    );
  }
});

const ProductVariant =
  mongoose.models.ProductVariant || mongoose.model('ProductVariant', productVariantSchema);

export default ProductVariant;
