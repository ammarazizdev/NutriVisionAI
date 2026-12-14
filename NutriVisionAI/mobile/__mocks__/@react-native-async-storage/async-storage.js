// In-memory AsyncStorage for Jest.
const store = new Map();
const api = {
  getItem: jest.fn(async k => (store.has(k) ? store.get(k) : null)),
  setItem: jest.fn(async (k, v) => void store.set(k, v)),
  removeItem: jest.fn(async k => void store.delete(k)),
  clear: jest.fn(async () => store.clear()),
  getAllKeys: jest.fn(async () => [...store.keys()]),
};
module.exports = {__esModule: true, default: api, ...api};
