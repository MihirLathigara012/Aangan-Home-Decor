import mongoose from 'mongoose';
import { createSchema, decimalField, refField } from './schemaHelpers.js';

const roomSchema = createSchema(
  {
    project_id: refField('DesignProject'),
    room_type: {
      type: String,
      required: true,
      trim: true,
    },
    length_ft: decimalField({ minExclusive: 0, scale: 2 }),
    width_ft: decimalField({ minExclusive: 0, scale: 2 }),
    photo_url: {
      type: String,
      default: null,
      trim: true,
    },
  },
  'rooms'
);

const Room = mongoose.models.Room || mongoose.model('Room', roomSchema);

export default Room;
