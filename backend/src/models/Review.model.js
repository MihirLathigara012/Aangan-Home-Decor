import mongoose from 'mongoose';
import { createSchema, intField, refField } from './schemaHelpers.js';

const reviewSchema = createSchema(
  {
    order_item_id: refField('OrderItem', { unique: true }),
    rating: intField({ min: 1, max: 5 }),
    comment: {
      type: String,
      default: null,
      trim: true,
    },
  },
  'reviews'
);

const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);

export default Review;
