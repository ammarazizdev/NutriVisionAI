import {Schema, Types, model, type InferSchemaType} from 'mongoose';
import {toJSONTransform} from './shared.js';

export const DIETARY_PREFERENCES = [
  'vegetarian',
  'vegan',
  'pescatarian',
  'keto',
  'low_carb',
  'paleo',
  'mediterranean',
  'halal',
  'kosher',
  'gluten_free',
  'dairy_free',
  'nut_free',
] as const;

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

const preferencesSchema = new Schema(
  {
    user: {type: Types.ObjectId, ref: 'User', required: true},
    dietaryPreferences: {
      type: [{type: String, enum: DIETARY_PREFERENCES}],
      default: [],
    },
    allergies: {
      type: [{type: String, trim: true, lowercase: true, maxlength: 60}],
      default: [],
      validate: {validator: (a: string[]) => a.length <= 30, message: 'Too many allergies'},
    },
    dislikedFoods: {
      type: [{type: String, trim: true, lowercase: true, maxlength: 60}],
      default: [],
      validate: {validator: (a: string[]) => a.length <= 50, message: 'Too many disliked foods'},
    },
    units: {type: String, enum: ['metric', 'imperial'], default: 'metric'},
    notifications: {
      mealReminders: {type: Boolean, default: true},
      reminderTimes: {
        type: [{type: String, match: [HHMM, 'Use HH:mm']}],
        default: ['08:00', '13:00', '19:00'],
      },
      dailySummary: {type: Boolean, default: true},
      weeklyReport: {type: Boolean, default: true},
      aiTips: {type: Boolean, default: false},
    },
    /** FCM/APNs device tokens for push notifications. */
    pushTokens: {
      type: [
        {
          _id: false,
          token: {type: String, required: true, maxlength: 4096},
          platform: {type: String, enum: ['android', 'ios'], required: true},
          updatedAt: {type: Date, default: () => new Date()},
        },
      ],
      default: [],
    },
  },
  {timestamps: true, toJSON: toJSONTransform(['pushTokens'])},
);

preferencesSchema.index({user: 1}, {unique: true});

export type UserPreferences = InferSchemaType<typeof preferencesSchema>;
export const UserPreferencesModel = model('UserPreferences', preferencesSchema);
