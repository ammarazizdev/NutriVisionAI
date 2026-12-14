// In-memory keychain for Jest.
const items = new Map();
module.exports = {
  ACCESSIBLE: {AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AccessibleAfterFirstUnlockThisDeviceOnly'},
  setGenericPassword: jest.fn(async (username, password, o = {}) => {
    items.set(o.service ?? 'default', {username, password});
    return {service: o.service, storage: 'mock'};
  }),
  getGenericPassword: jest.fn(async (o = {}) => items.get(o.service ?? 'default') ?? false),
  resetGenericPassword: jest.fn(async (o = {}) => items.delete(o.service ?? 'default')),
  __items: items,
};
