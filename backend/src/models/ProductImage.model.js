import mongoose from 'mongoose';
import { createSchema, intField, refField } from './schemaHelpers.js';

const productImageSchema = createSchema(
  {
    product_id: refField('Product'),
    image_url: {
      type: String,
      required: true,
      trim: true,
    },
    sort_order: intField({ min: 0 }),
  },
  'product_images'
);

productImageSchema.index({ product_id: 1, sort_order: 1 }, { unique: true });

const ProductImage =
  mongoose.models.ProductImage || mongoose.model('ProductImage', productImageSchema);

export default ProductImage;
