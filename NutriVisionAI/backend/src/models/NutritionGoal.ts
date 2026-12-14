import {Schema, Types, model, type InferSchemaType} from 'mongoose';
import {toJSONTransform} from './shared.js';

/**
 * A user's daily targets. Goals are versioned: a change creates a new active
 * goal and deactivates the previous one, so past days keep the goal that
 * applied when they were logged.
 */
const nutritionGoalSchema = new Schema(
  {
    user: {type: Types.ObjectId, ref: 'User', required: true},
    calories: {type: Number, required: true, min: 800, max: 10_000},
    protein: {type: Number, required: true, min: 0, max: 1_000},
    carbs: {type: Number, required: true, min: 0, max: 1_500},
    fats: {type: Number, required: true, min: 0, max: 600},
    fiber: {type: Number, min: 0, max: 200},
    waterMl: {type: Number, min: 0, max: 10_000},
    source: {type: String, enum: ['calculated', 'custom'], required: true},
    /** Inputs used when `source` is "calculated" (for transparency in the UI). */
    calculation: {
      method: {type: String, enum: ['mifflin_st_jeor']},
      bmr: {type: Number, min: 0},
      tdee: {type: Number, min: 0},
      activityMultiplier: {type: Number, min: 1, max: 2.5},
      goalAdjustment: {type: Number, min: -1500, max: 1500},
    },
    effectiveFrom: {type: Date, required: true, default: () => new Date()},
    isActive: {type: Boolean, default: true},
  },
  {timestamps: true, toJSON: toJSONTransform()},
);

nutritionGoalSchema.index({user: 1, effectiveFrom: -1});
// At most one active goal per user.
nutritionGoalSchema.index(
  {user: 1, isActive: 1},
  {unique: true, partialFilterExpression: {isActive: true}},
);

export type NutritionGoal = InferSchemaType<typeof nutritionGoalSchema>;
export const NutritionGoalModel = model('NutritionGoal', nutritionGoalSchema);
