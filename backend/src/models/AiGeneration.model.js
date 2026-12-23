import mongoose from 'mongoose';
import { createSchema, decimalField, refField } from './schemaHelpers.js';

const aiGenerationSchema = createSchema(
  {
    room_id: refField('Room'),
    prompt: {
      type: String,
      required: true,
      trim: true,
    },
    input_image_url: {
      type: String,
      required: true,
      trim: true,
    },
    output_image_url: {
      type: String,
      default: null,
      trim: true,
    },
    status: {
      type: String,
      enum: ['queued', 'done', 'failed'],
      required: true,
      default: 'queued',
    },
    cost: decimalField({ min: 0, scale: 4 }),
  },
  'ai_generations'
);

// Supports composite (generation_id, room_id) validation from designs.
aiGenerationSchema.index({ _id: 1, room_id: 1 });

const AiGeneration =
  mongoose.models.AiGeneration || mongoose.model('AiGeneration', aiGenerationSchema);

export default AiGeneration;
