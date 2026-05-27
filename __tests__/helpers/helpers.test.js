// Integration test proving that wx-mock.js and mock-db.js helpers are functional
// and available for per-test isolation when needed.
const { createWxMock, resetAllWxMocks } = require('./wx-mock');
const mockDb = require('./mock-db');

describe('helpers/wx-mock', () => {
  it('createWxMock returns a fresh mock with all expected APIs', () => {
    const mock = createWxMock();
    expect(mock.getStorageSync).toBeDefined();
    expect(mock.request).toBeDefined();
    expect(mock.navigateTo).toBeDefined();
    expect(mock.cloud.callFunction).toBeDefined();
    // Fresh mock returns undefined for getStorageSync (matching WeChat behavior)
    expect(mock.getStorageSync()).toBeUndefined();
  });

  it('resetAllWxMocks resets the global wx mock state', () => {
    // Simulate usage: call a mock, then reset
    wx.getStorageSync('someKey');
    expect(wx.getStorageSync).toHaveBeenCalled();

    resetAllWxMocks();
    expect(wx.getStorageSync).not.toHaveBeenCalled();
  });
});

describe('helpers/mock-db', () => {
  beforeEach(() => {
    mockDb.clear();
  });

  it('set and get round-trip', () => {
    mockDb.set('token', 'abc123');
    expect(mockDb.get('token')).toBe('abc123');
  });

  it('get returns undefined for missing keys', () => {
    expect(mockDb.get('nonexistent')).toBeUndefined();
  });

  it('remove deletes a key', () => {
    mockDb.set('key', 'value');
    mockDb.remove('key');
    expect(mockDb.get('key')).toBeUndefined();
  });

  it('clear removes all keys', () => {
    mockDb.set('a', 1);
    mockDb.set('b', 2);
    mockDb.clear();
    expect(mockDb.getAll()).toEqual({});
  });

  it('getAll returns a copy of all stored data', () => {
    mockDb.set('x', 10);
    mockDb.set('y', 20);
    expect(mockDb.getAll()).toEqual({ x: 10, y: 20 });
  });
});
