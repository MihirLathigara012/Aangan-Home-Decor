import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  refField,
  registerDeleteHook,
  resolveTargetIds,
} from './schemaHelpers.js';

const productSchema = createSchema(
  {
    seller_id: refField('SellerProfile'),
    category_id: refField('Category'),
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'hidden'],
      required: true,
      default: 'pending',
    },
  },
  'products'
);

registerDeleteHook(productSchema, async (context, isQuery) => {
  const productIds = await resolveTargetIds(context, isQuery);
  if (productIds.length === 0) return;

  const variants = await mongoose
    .model('ProductVariant')
    .find({ product_id: { $in: productIds } })
    .select('_id')
    .lean();
  const variantIds = variants.map((variant) => variant._id);

  if (variantIds.length > 0) {
    const hasOrderItems = await mongoose
      .model('OrderItem')
      .exists({ variant_id: { $in: variantIds } });
    if (hasOrderItems) {
      throw createRestrictDeleteError(
        'Cannot delete product referenced by order_items; set status to "hidden" instead.'
      );
    }
  }

  await mongoose.model('ProductImage').deleteMany({ product_id: { $in: productIds } });
});

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

export default Product;
