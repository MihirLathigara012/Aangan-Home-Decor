import mongoose from 'mongoose';
import {
  createRestrictDeleteError,
  createSchema,
  intField,
  refField,
  registerDeleteHook,
  resolveTargetIds,
} from './schemaHelpers.js';

const designSchema = createSchema(
  {
    room_id: refField('Room'),
    generation_id: refField('AiGeneration'),
    version: intField({ min: 1 }),
    status: {
      type: String,
      enum: ['draft', 'liked', 'approved'],
      required: true,
      default: 'draft',
    },
  },
  'designs'
);

designSchema.index({ room_id: 1, version: 1 }, { unique: true });

// Enforce composite FK: (generation_id, room_id) must match ai_generations(id, room_id).
designSchema.pre('validate', async function () {
  if (mongoose.connection.readyState !== 1) return;
  if (!this.room_id || !this.generation_id) return;

  const matchingGeneration = await mongoose
    .model('AiGeneration')
    .exists({ _id: this.generation_id, room_id: this.room_id });

  if (!matchingGeneration) {
    this.invalidate(
      'generation_id',
      'generation_id must belong to the same room_id as this design.'
    );
  }
});

registerDeleteHook(designSchema, async (context, isQuery) => {
  const designIds = await resolveTargetIds(context, isQuery);
  if (designIds.length === 0) return;

  const items = await mongoose
    .model('DesignItem')
    .find({ design_id: { $in: designIds } })
    .select('_id')
    .lean();
  const itemIds = items.map((item) => item._id);

  if (itemIds.length > 0) {
    const referencedInOrders = await mongoose
      .model('OrderItem')
      .exists({ design_item_id: { $in: itemIds } });
    if (referencedInOrders) {
      throw createRestrictDeleteError(
        'Cannot delete design whose design_items are referenced by order_items.'
      );
    }
    await mongoose.model('DesignItem').deleteMany({ design_id: { $in: designIds } });
  }
});

const Design = mongoose.models.Design || mongoose.model('Design', designSchema);

export default Design;
