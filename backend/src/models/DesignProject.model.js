import mongoose from 'mongoose';
import { createSchema, decimalField, refField } from './schemaHelpers.js';

const designProjectSchema = createSchema(
  {
    customer_id: refField('User'),
    title: {
      type: String,
      required: true,
      trim: true,
    },
    style: {
      type: String,
      required: true,
      trim: true,
    },
    budget: decimalField({ min: 0, scale: 2 }),
    status: {
      type: String,
      enum: ['draft', 'active', 'completed'],
      required: true,
      default: 'draft',
    },
  },
  'design_projects'
);

const DesignProject =
  mongoose.models.DesignProject || mongoose.model('DesignProject', designProjectSchema);

export default DesignProject;
