import mongoose from 'mongoose';
import { createSchema, refField } from './schemaHelpers.js';

const aiMessageSchema = createSchema(
  {
    user_id: refField('User'),
    project_id: refField('DesignProject', { required: false, defaultValue: null }),
    sender: {
      type: String,
      enum: ['customer', 'ai'],
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  'ai_messages'
);

const AiMessage = mongoose.models.AiMessage || mongoose.model('AiMessage', aiMessageSchema);

export default AiMessage;
