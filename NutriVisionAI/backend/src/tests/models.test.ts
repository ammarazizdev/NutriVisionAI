import {Types} from 'mongoose';
import {describe, expect, it} from 'vitest';
import {
  ConversationModel,
  DailyNutritionModel,
  FoodItemModel,
  MealModel,
  MessageModel,
  NutritionGoalModel,
  RefreshTokenModel,
  UserModel,
  UserPreferencesModel,
  sumNutrition,
} from '../models/index.js';
import {useTestDb} from './db.js';

useTestDb();

/** Collects validation errors by path (empty object when valid). */
async function errorsOf(doc: {validate: () => Promise<void>}): Promise<Record<string, unknown>> {
  try {
    await doc.validate();
    return {};
  } catch (e) {
    return (e as {errors?: Record<string, unknown>}).errors ?? {};
  }
}

const newUser = (email = 'Ada@Example.com') =>
  UserModel.create({email, passwordHash: 'hash', name: 'Ada'});

describe('User', () => {
  it('normalises email, hides secrets in JSON, exposes id', async () => {
    const u = await newUser();
    expect(u.email).toBe('ada@example.com');
    const json = u.toJSON() as Record<string, unknown>;
    expect(json.passwordHash).toBeUndefined();
    expect(json._id).toBeUndefined();
    expect(json.id).toBe(String(u._id));
  });

  it('does not select passwordHash by default', async () => {
    await newUser();
    const found = await UserModel.findOne({email: 'ada@example.com'});
    expect(found?.passwordHash).toBeUndefined();
    const withHash = await UserModel.findOne({email: 'ada@example.com'}).select('+passwordHash');
    expect(withHash?.passwordHash).toBe('hash');
  });

  it('enforces unique email (case-insensitive)', async () => {
    await newUser('x@y.com');
    await expect(newUser('X@Y.com')).rejects.toMatchObject({code: 11000});
  });

  it('validates email, timezone, age and body metrics', async () => {
    const bad = new UserModel({
      email: 'nope',
      passwordHash: 'h',
      name: 'A',
      timezone: 'Mars/Base',
      profile: {heightCm: 10, dateOfBirth: new Date()},
    });
    expect(Object.keys(await errorsOf(bad))).toEqual(
      expect.arrayContaining(['email', 'timezone', 'profile.heightCm', 'profile.dateOfBirth']),
    );
  });

  it('computes age from date of birth', async () => {
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - 30);
    dob.setDate(dob.getDate() - 1);
    const u = new UserModel({email: 'a@b.co', passwordHash: 'h', name: 'A', profile: {dateOfBirth: dob}});
    expect(u.get('age')).toBe(30);
  });
});

describe('Meal', () => {
  it('computes totals from items × servings', async () => {
    const u = await newUser();
    const meal = await MealModel.create({
      user: u._id,
      name: 'Chicken Rice Bowl',
      mealType: 'lunch',
      consumedAt: new Date(),
      dayKey: '2026-12-03',
      source: 'ai_scan',
      servings: 2,
      items: [
        {name: 'Chicken', quantity: 150, unit: 'grams', nutrition: {calories: 250, protein: 30, carbs: 0, fats: 8}},
        {name: 'Rice', quantity: 200, unit: 'grams', nutrition: {calories: 260, protein: 5, carbs: 56, fats: 0.6, fiber: 1.2}},
      ],
      nutrition: {calories: 0, protein: 0, carbs: 0, fats: 0},
      ai: {confidence: 0.87, isEstimate: true},
    });
    expect(meal.nutrition.calories).toBe(1020);
    expect(meal.nutrition.protein).toBe(70);
    expect(meal.nutrition.fats).toBe(17.2);
    expect(meal.nutrition.fiber).toBe(2.4);
  });

  it('rejects bad dayKey, negative macros and unknown meal type', async () => {
    const m = new MealModel({
      user: new Types.ObjectId(),
      name: 'x',
      mealType: 'brunch',
      consumedAt: new Date(),
      dayKey: '2026-13-01',
      source: 'manual',
      nutrition: {calories: -5, protein: 0, carbs: 0, fats: 0},
    });
    const keys = Object.keys(await errorsOf(m));
    expect(keys).toEqual(expect.arrayContaining(['mealType', 'dayKey', 'nutrition.calories']));
  });
});

describe('NutritionGoal', () => {
  it('allows only one active goal per user', async () => {
    const u = await newUser();
    const g = {user: u._id, calories: 2000, protein: 120, carbs: 220, fats: 65, source: 'custom' as const};
    await NutritionGoalModel.create(g);
    await expect(NutritionGoalModel.create(g)).rejects.toMatchObject({code: 11000});
    await NutritionGoalModel.create({...g, isActive: false}); // history is fine
    expect(await NutritionGoalModel.countDocuments({user: u._id})).toBe(2);
  });
});

describe('DailyNutrition', () => {
  it('is unique per user and day', async () => {
    const u = await newUser();
    await DailyNutritionModel.create({user: u._id, dayKey: '2026-12-03'});
    await expect(DailyNutritionModel.create({user: u._id, dayKey: '2026-12-03'})).rejects.toMatchObject({
      code: 11000,
    });
  });
});

describe('FoodItem', () => {
  it('derives normalizedName and requires externalId for USDA foods', async () => {
    const f = await FoodItemModel.create({
      name: '  Brown   Rice ',
      source: 'user',
      per100g: {calories: 123, protein: 2.7, carbs: 25.6, fats: 1},
    });
    expect(f.normalizedName).toBe('brown rice');
    const usda = new FoodItemModel({name: 'Rice', source: 'usda', per100g: {calories: 1}});
    await expect(usda.validate()).rejects.toThrow(/externalId/);
  });
});

describe('UserPreferences', () => {
  it('applies notification defaults and validates reminder times', async () => {
    const u = await newUser();
    const p = await UserPreferencesModel.create({user: u._id});
    expect(p.notifications?.reminderTimes).toEqual(['08:00', '13:00', '19:00']);
    const bad = new UserPreferencesModel({user: u._id, notifications: {reminderTimes: ['25:00']}});
    expect(Object.keys(await errorsOf(bad))).toContain('notifications.reminderTimes.0');
  });
});

describe('Conversation & Message', () => {
  it('stores messages linked to a conversation', async () => {
    const u = await newUser();
    const c = await ConversationModel.create({user: u._id});
    await MessageModel.create({conversation: c._id, user: u._id, role: 'user', content: 'Hi'});
    expect(await MessageModel.countDocuments({conversation: c._id})).toBe(1);
    const bad = new MessageModel({conversation: c._id, user: u._id, role: 'system', content: 'x'});
    expect((await errorsOf(bad)).role).toBeDefined();
  });
});

describe('RefreshToken', () => {
  it('has a TTL index on expiresAt and unique tokenHash', async () => {
    const indexes = await RefreshTokenModel.collection.indexes();
    const ttl = indexes.find(i => i.key.expiresAt === 1);
    expect(ttl?.expireAfterSeconds).toBe(0);
    expect(indexes.find(i => i.key.tokenHash === 1)?.unique).toBe(true);
  });
});

describe('sumNutrition', () => {
  it('sums and rounds, keeping optional fields only when present', () => {
    expect(sumNutrition([{calories: 1.04, protein: 1, carbs: 2, fats: 3}, undefined, {calories: 2.02, protein: 0, carbs: 0, fats: 0}])).toEqual({
      calories: 3.1,
      protein: 1,
      carbs: 2,
      fats: 3,
    });
  });
});
