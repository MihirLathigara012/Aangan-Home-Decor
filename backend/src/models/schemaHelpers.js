import mongoose from 'mongoose';

const { Schema, Types } = mongoose;
const DECIMAL_PATTERN = /^-?\d+(?:\.\d+)?$/;

/**
 * Converts a numeric string or Decimal128 into an exact scaled BigInt for comparison.
 */
export function decimalToScaledBigInt(value, scale = 4) {
  if (value === null || value === undefined) return null;
  const raw = value.toString().trim();
  if (!DECIMAL_PATTERN.test(raw)) return null;

  const negative = raw.startsWith('-');
  const unsigned = negative ? raw.slice(1) : raw;
  const [wholePart, fracPart = ''] = unsigned.split('.');

  if (fracPart.length > scale) return null;

  const paddedFrac = fracPart.padEnd(scale, '0');
  const combined = BigInt(`${wholePart}${paddedFrac}`);
  return negative ? -combined : combined;
}

/**
 * Converts Decimal128 fields into clean strings during JSON/Object serialization.
 */
function normalizeDecimalValue(value) {
  if (value instanceof Types.Decimal128) {
    return value.toString();
  }
  if (Array.isArray(value)) {
    return value.map(normalizeDecimalValue);
  }
  if (value && typeof value === 'object') {
    if (value instanceof Date || value instanceof Types.ObjectId || Buffer.isBuffer(value)) {
      return value;
    }
    if (typeof value.$numberDecimal === 'string' && Object.keys(value).length === 1) {
      return value.$numberDecimal;
    }
    const normalized = {};
    for (const [key, entry] of Object.entries(value)) {
      normalized[key] = normalizeDecimalValue(entry);
    }
    return normalized;
  }
  return value;
}

/**
 * Builds a Mongoose schema with consistent snake_case collection naming and timestamps.
 */
export function createSchema(definition, collectionName, options = {}) {
  const transform = (_doc, ret) => {
    delete ret.__v;
    return normalizeDecimalValue(ret);
  };

  return new Schema(definition, {
    collection: collectionName,
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: { virtuals: true, transform },
    toObject: { virtuals: true, transform },
    ...options,
  });
}

/**
 * Creates a Decimal128 field definition with exact scale and numeric range validation.
 */
export function decimalField({
  required = true,
  min,
  minExclusive,
  max,
  scale = 2,
  defaultValue,
} = {}) {
  const field = {
    type: Schema.Types.Decimal128,
    required,
    validate: {
      validator(value) {
        if (value === null || value === undefined) {
          return !required;
        }
        const scaled = decimalToScaledBigInt(value, scale);
        if (scaled === null) return false;

        if (min !== undefined) {
          const minScaled = decimalToScaledBigInt(String(min), scale);
          if (scaled < minScaled) return false;
        }
        if (minExclusive !== undefined) {
          const minExScaled = decimalToScaledBigInt(String(minExclusive), scale);
          if (scaled <= minExScaled) return false;
        }
        if (max !== undefined) {
          const maxScaled = decimalToScaledBigInt(String(max), scale);
          if (scaled > maxScaled) return false;
        }
        return true;
      },
      message: (props) =>
        `Invalid decimal value "${props.value}" for path "${props.path}" (max scale ${scale}).`,
    },
  };

  if (defaultValue !== undefined) {
    field.default = defaultValue;
  }

  return field;
}

/**
 * Creates an integer Number field definition with integer and range checks.
 */
export function intField({ required = true, min, max, defaultValue } = {}) {
  const field = {
    type: Number,
    required,
    validate: {
      validator(value) {
        if (value === null || value === undefined) return !required;
        if (!Number.isInteger(value)) return false;
        if (min !== undefined && value < min) return false;
        if (max !== undefined && value > max) return false;
        return true;
      },
      message: (props) => `Invalid integer value "${props.value}" for path "${props.path}".`,
    },
  };

  if (defaultValue !== undefined) {
    field.default = defaultValue;
  }

  return field;
}

/**
 * Creates a foreign-key ObjectId field definition indexed by default unless unique.
 */
export function refField(ref, { required = true, unique = false, defaultValue } = {}) {
  const field = {
    type: Schema.Types.ObjectId,
    ref,
    required,
  };

  if (unique) {
    field.unique = true;
  } else {
    field.index = true;
  }

  if (defaultValue !== undefined) {
    field.default = defaultValue;
  }

  return field;
}

/**
 * Creates a restricted delete error for protected accounting/order references.
 */
export function createRestrictDeleteError(message) {
  const error = new Error(message);
  error.statusCode = 409;
  error.code = 'RESTRICT_DELETE';
  return error;
}

/**
 * Extracts target document IDs for both document and query delete hooks.
 */
export async function resolveTargetIds(context, isQueryMiddleware) {
  if (mongoose.connection.readyState !== 1) return [];
  if (!isQueryMiddleware) {
    return context?._id ? [context._id] : [];
  }
  const docs = await context.model.find(context.getFilter()).select('_id').lean();
  return docs.map((doc) => doc._id);
}

/**
 * Registers pre-delete guards on both document and query delete operations.
 */
export function registerDeleteHook(schema, handler) {
  schema.pre('deleteOne', { document: true, query: false }, async function () {
    await handler(this, false);
  });
  schema.pre('deleteOne', { document: false, query: true }, async function () {
    await handler(this, true);
  });
  schema.pre('deleteMany', { document: false, query: true }, async function () {
    await handler(this, true);
  });
  schema.pre('findOneAndDelete', async function () {
    await handler(this, true);
  });
}
