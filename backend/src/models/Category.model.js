import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  decimalField,
  refField,
  registerDeleteHook,
  resolveTargetIds,
} from './schemaHelpers.js';

const categorySchema = createSchema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    parent_id: refField('Category', { required: false, defaultValue: null }),
    commission_percent: decimalField({ min: 0, max: 100, scale: 2 }),
  },
  'categories'
);

registerDeleteHook(categorySchema, async (context, isQuery) => {
  const categoryIds = await resolveTargetIds(context, isQuery);
  if (categoryIds.length === 0) return;

  const [hasProducts, hasChildren] = await Promise.all([
    mongoose.model('Product').exists({ category_id: { $in: categoryIds } }),
    mongoose.model('Category').exists({ parent_id: { $in: categoryIds } }),
  ]);

  if (hasProducts || hasChildren) {
    throw createRestrictDeleteError(
      'Cannot delete category that has child categories or products.'
    );
  }
});

const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);

export default Category;
