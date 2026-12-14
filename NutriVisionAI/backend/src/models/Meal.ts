import {Schema, Types, model, type HydratedDocument, type InferSchemaType} from 'mongoose';
import {DAY_KEY_REGEX, nutritionSchema, sumNutrition, toJSONTransform} from './shared.js';

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export const PORTION_UNITS = ['grams', 'ml', 'serving', 'piece', 'cup', 'tbsp', 'tsp', 'oz'] as const;

const mealItemSchema = new Schema(
  {
    foodItem: {type: Types.ObjectId, ref: 'FoodItem'},
    name: {type: String, required: true, trim: true, maxlength: 200},
    quantity: {type: Number, required: true, min: 0.01, max: 10_000},
    unit: {type: String, enum: PORTION_UNITS, required: true},
    /** Weight in grams, when known — basis for per-100 g database maths. */
    grams: {type: Number, min: 0, max: 10_000},
    nutrition: {type: nutritionSchema, required: true},
  },
  {_id: true},
);

const meal = new Schema(
  {
    user: {type: Types.ObjectId, ref: 'User', required: true},
    name: {type: String, required: true, trim: true, minlength: 1, maxlength: 200},
    mealType: {type: String, enum: MEAL_TYPES, required: true},
    consumedAt: {type: Date, required: true},
    /** Calendar day in the user's timezone when the meal was eaten. */
    dayKey: {type: String, required: true, match: [DAY_KEY_REGEX, 'dayKey must be yyyy-mm-dd']},

    image: {
      url: {type: String, maxlength: 2048},
      publicId: {type: String, maxlength: 255},
      width: {type: Number, min: 0},
      height: {type: Number, min: 0},
    },

    portion: {
      amount: {type: Number, min: 0.01, max: 10_000},
      unit: {type: String, enum: PORTION_UNITS},
    },
    /** Number of portions eaten; item nutrition is per one portion. */
    servings: {type: Number, min: 0.1, max: 50, default: 1},
    items: {type: [mealItemSchema], default: []},
    ingredients: {
      type: [{type: String, trim: true, maxlength: 80}],
      default: [],
      validate: {validator: (a: string[]) => a.length <= 50, message: 'Too many ingredients'},
    },
    /** Totals for the whole meal (items × servings). Computed when items exist. */
    nutrition: {type: nutritionSchema, required: true},

    source: {type: String, enum: ['ai_scan', 'manual'], required: true},
    ai: {
      model: {type: String, maxlength: 80},
      detectedName: {type: String, maxlength: 200},
      confidence: {type: Number, min: 0, max: 1},
      isEstimate: {type: Boolean, default: true},
      healthScore: {type: Number, min: 0, max: 10},
      nutritionSource: {type: String, enum: ['ai', 'usda', 'mixed']},
      corrected: {type: Boolean, default: false},
      correctedAt: {type: Date},
    },
    notes: {type: String, trim: true, maxlength: 1000},
  },
  {timestamps: true, toJSON: toJSONTransform()},
);

meal.pre('validate', function (this: HydratedDocument<InferSchemaType<typeof meal>>) {
  if (this.items.length > 0) {
    const perServing = sumNutrition(this.items.map(i => i.nutrition ?? undefined));
    const s = this.servings ?? 1;
    const scaled = sumNutrition([
      {
        calories: perServing.calories * s,
        protein: perServing.protein * s,
        carbs: perServing.carbs * s,
        fats: perServing.fats * s,
        ...(perServing.fiber !== undefined ? {fiber: perServing.fiber * s} : {}),
        ...(perServing.sugar !== undefined ? {sugar: perServing.sugar * s} : {}),
        ...(perServing.sodiumMg !== undefined ? {sodiumMg: perServing.sodiumMg * s} : {}),
      },
    ]);
    this.set('nutrition', scaled);
  }
});

meal.index({user: 1, consumedAt: -1});
meal.index({user: 1, dayKey: 1});
meal.index({user: 1, mealType: 1, consumedAt: -1});

export type Meal = InferSchemaType<typeof meal>;
export const MealModel = model('Meal', meal);
