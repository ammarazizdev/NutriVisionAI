import {Schema, model, type HydratedDocument, type InferSchemaType} from 'mongoose';
import {toJSONTransform} from './shared.js';

export const GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'] as const;
export const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'very_active'] as const;
export const FITNESS_GOALS = ['lose_weight', 'maintain', 'gain_muscle', 'gain_weight'] as const;

/** One-time code (email verification / password reset). Only the hash is stored. */
const otpSchema = new Schema(
  {
    codeHash: {type: String, required: true},
    expiresAt: {type: Date, required: true},
    attempts: {type: Number, default: 0, min: 0},
    sentAt: {type: Date, default: () => new Date()},
  },
  {_id: false},
);

const profileSchema = new Schema(
  {
    dateOfBirth: {
      type: Date,
      validate: {
        validator: (d: Date) => {
          const age = (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
          return age >= 13 && age <= 120;
        },
        message: 'Age must be between 13 and 120',
      },
    },
    heightCm: {type: Number, min: 50, max: 272},
    weightKg: {type: Number, min: 20, max: 635},
    targetWeightKg: {type: Number, min: 20, max: 635},
    gender: {type: String, enum: GENDERS},
    activityLevel: {type: String, enum: ACTIVITY_LEVELS},
    goal: {type: String, enum: FITNESS_GOALS},
  },
  {_id: false},
);

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address'],
    },
    passwordHash: {type: String, required: true, select: false},
    name: {type: String, required: true, trim: true, minlength: 1, maxlength: 80},
    avatarUrl: {type: String, trim: true, maxlength: 2048},

    emailVerified: {type: Boolean, default: false},
    emailVerifiedAt: {type: Date},
    emailVerification: {type: otpSchema, select: false},
    passwordReset: {type: otpSchema, select: false},
    passwordChangedAt: {type: Date},

    profile: {type: profileSchema, default: () => ({})},
    onboardingCompleted: {type: Boolean, default: false},
    /** IANA zone, e.g. "Asia/Karachi" — defines the user's calendar day. */
    timezone: {
      type: String,
      default: 'UTC',
      validate: {
        validator: (tz: string) => {
          try {
            new Intl.DateTimeFormat('en-US', {timeZone: tz});
            return true;
          } catch {
            return false;
          }
        },
        message: 'Invalid timezone',
      },
    },
    status: {type: String, enum: ['active', 'disabled'], default: 'active'},
    lastLoginAt: {type: Date},
  },
  {
    timestamps: true,
    toJSON: toJSONTransform(['passwordHash', 'emailVerification', 'passwordReset']),
    toObject: {virtuals: true},
  },
);

userSchema.index({email: 1}, {unique: true});

userSchema.virtual('age').get(function (this: HydratedDocument<InferSchemaType<typeof userSchema>>) {
  const dob = this.profile?.dateOfBirth;
  if (!dob) return undefined;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
});

export type User = InferSchemaType<typeof userSchema>;
export type UserDoc = HydratedDocument<User>;
export const UserModel = model('User', userSchema);
