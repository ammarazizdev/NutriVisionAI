import {Schema, Types, model, type InferSchemaType} from 'mongoose';
import {DAY_KEY_REGEX, nutritionSchema, toJSONTransform} from './shared.js';

/**
 * Per-user, per-day rollup of meals plus a snapshot of the goal in force that
 * day. Rebuilt from meals whenever a meal on that day changes (Phase 7), so
 * the dashboard and analytics never re-aggregate raw meals.
 */
const dailyNutritionSchema = new Schema(
  {
    user: {type: Types.ObjectId, ref: 'User', required: true},
    dayKey: {type: String, required: true, match: [DAY_KEY_REGEX, 'dayKey must be yyyy-mm-dd']},
    totals: {type: nutritionSchema, required: true, default: () => ({})},
    mealCount: {type: Number, min: 0, default: 0},
    byMealType: {
      breakfast: {type: Number, min: 0, default: 0},
      lunch: {type: Number, min: 0, default: 0},
      dinner: {type: Number, min: 0, default: 0},
      snack: {type: Number, min: 0, default: 0},
    },
    goal: {
      calories: {type: Number, min: 0},
      protein: {type: Number, min: 0},
      carbs: {type: Number, min: 0},
      fats: {type: Number, min: 0},
    },
    computedAt: {type: Date, default: () => new Date()},
  },
  {timestamps: true, toJSON: toJSONTransform()},
);

dailyNutritionSchema.index({user: 1, dayKey: 1}, {unique: true});

export type DailyNutrition = InferSchemaType<typeof dailyNutritionSchema>;
export const DailyNutritionModel = model('DailyNutrition', dailyNutritionSchema);
