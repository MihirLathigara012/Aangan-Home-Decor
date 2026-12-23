import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  intField,
  refField,
  registerDeleteHook,
  resolveTargetIds,
} from './schemaHelpers.js';

const designItemSchema = createSchema(
  {
    design_id: refField('Design'),
    variant_id: refField('ProductVariant'),
    quantity: intField({ min: 1 }),
    placement: {
      type: String,
      default: null,
      trim: true,
    },
  },
  'design_items'
);

registerDeleteHook(designItemSchema, async (context, isQuery) => {
  const itemIds = await resolveTargetIds(context, isQuery);
  if (itemIds.length === 0) return;

  const hasOrderItems = await mongoose
    .model('OrderItem')
    .exists({ design_item_id: { $in: itemIds } });
  if (hasOrderItems) {
    throw createRestrictDeleteError(
      'Cannot delete design_item referenced by existing order_items.'
    );
  }
});

const DesignItem = mongoose.models.DesignItem || mongoose.model('DesignItem', designItemSchema);

export default DesignItem;
