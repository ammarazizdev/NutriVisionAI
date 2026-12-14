import {Schema} from 'mongoose';

/** yyyy-mm-dd — a calendar day in the user's own timezone. */
export const DAY_KEY_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
  sugar?: number;
  sodiumMg?: number;
}

const nonNegative = {type: Number, min: 0, default: 0};

/** Reusable macro block. Units: kcal for calories, grams for macros, mg for sodium. */
export const nutritionSchema = new Schema<Nutrition>(
  {
    calories: {...nonNegative, max: 20_000},
    protein: {...nonNegative, max: 2_000},
    carbs: {...nonNegative, max: 2_000},
    fats: {...nonNegative, max: 2_000},
    fiber: {type: Number, min: 0, max: 500},
    sugar: {type: Number, min: 0, max: 2_000},
    sodiumMg: {type: Number, min: 0, max: 100_000},
  },
  {_id: false},
);

export const MACRO_KEYS = ['calories', 'protein', 'carbs', 'fats', 'fiber', 'sugar', 'sodiumMg'] as const;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Sums nutrition blocks; optional fields stay absent unless some input has them. */
export function sumNutrition(items: Array<Partial<Nutrition> | undefined>): Nutrition {
  const total: Nutrition = {calories: 0, protein: 0, carbs: 0, fats: 0};
  for (const item of items) {
    if (!item) continue;
    for (const k of MACRO_KEYS) {
      const v = item[k];
      if (typeof v === 'number' && Number.isFinite(v)) {
        total[k] = (total[k] ?? 0) + v;
      }
    }
  }
  for (const k of MACRO_KEYS) {
    if (typeof total[k] === 'number') total[k] = round1(total[k]);
  }
  return total;
}

/** Strips secrets and renames _id → id in JSON responses. */
export function toJSONTransform(hidden: string[] = []) {
  return {
    virtuals: true,
    versionKey: false,
    transform(_doc: unknown, ret: Record<string, unknown>) {
      ret.id = String(ret._id);
      delete ret._id;
      for (const h of hidden) delete ret[h];
      return ret;
    },
  };
}
