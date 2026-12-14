import mongoose from 'mongoose';
import {afterAll, beforeAll, beforeEach} from 'vitest';
import * as models from '../models/index.js';

/** Connects to the test DB, builds indexes, and wipes collections between tests. */
export function useTestDb() {
  beforeAll(async () => {
    const uri = process.env.MONGODB_URI!;
    if (!uri.includes('_test')) throw new Error(`Refusing to run tests against ${uri}`);
    await mongoose.connect(uri, {serverSelectionTimeoutMS: 5000});
    await mongoose.connection.dropDatabase();
    for (const m of Object.values(models)) {
      if (typeof m === 'function' && 'createIndexes' in m) await (m as typeof models.UserModel).createIndexes();
    }
  });
  beforeEach(async () => {
    const cols = await mongoose.connection.db!.collections();
    await Promise.all(cols.map(c => c.deleteMany({})));
  });
  afterAll(async () => {
    await mongoose.disconnect();
  });
}
