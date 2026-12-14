import {Schema, Types, model, type HydratedDocument, type InferSchemaType} from 'mongoose';
import {nutritionSchema, toJSONTransform} from './shared.js';

/**
 * Canonical food reference with nutrition per 100 g. Populated from USDA
 * FoodData Central lookups (cached), AI detections, or user-created foods.
 */
const foodItemSchema = new Schema(
  {
    name: {type: String, required: true, trim: true, maxlength: 200},
    normalizedName: {type: String, required: true, lowercase: true, trim: true, maxlength: 200},
    brand: {type: String, trim: true, maxlength: 120},
    source: {type: String, enum: ['usda', 'ai', 'user'], required: true},
    /** e.g. USDA fdcId. Required for external sources. */
    externalId: {type: String, trim: true, maxlength: 64},
    per100g: {type: nutritionSchema, required: true},
    servingSizes: {
      type: [
        {
          _id: false,
          label: {type: String, required: true, trim: true, maxlength: 60},
          grams: {type: Number, required: true, min: 0.1, max: 5000},
        },
      ],
      default: [],
    },
    category: {type: String, trim: true, maxlength: 80},
    /** Owner for user-created foods; absent for shared/external foods. */
    createdBy: {type: Types.ObjectId, ref: 'User'},
    verified: {type: Boolean, default: false},
  },
  {timestamps: true, toJSON: toJSONTransform()},
);

foodItemSchema.pre('validate', function (this: HydratedDocument<InferSchemaType<typeof foodItemSchema>>) {
  if (this.name && !this.normalizedName) {
    this.normalizedName = this.name.toLowerCase().replace(/\s+/g, ' ').trim();
  }
  if (this.source === 'usda' && !this.externalId) {
    this.invalidate('externalId', 'externalId is required for USDA foods');
  }
});

foodItemSchema.index(
  {source: 1, externalId: 1},
  {unique: true, partialFilterExpression: {externalId: {$type: 'string'}}},
);
foodItemSchema.index({normalizedName: 1});
foodItemSchema.index({name: 'text', brand: 'text'});
foodItemSchema.index({createdBy: 1}, {partialFilterExpression: {createdBy: {$exists: true}}});

export type FoodItem = InferSchemaType<typeof foodItemSchema>;
export const FoodItemModel = model('FoodItem', foodItemSchema);
