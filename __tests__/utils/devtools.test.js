describe('utils/devtools', () => {
  let createDevTools;

  beforeEach(() => {
    jest.resetModules();
    // Default: develop mode
    global.wx.getAccountInfoSync.mockReturnValue({
      miniProgram: { envVersion: 'develop' }
    });
    createDevTools = require('../../miniprogram/utils/devtools').createDevTools;
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('createDevTools', () => {
    it('should create a devtools instance', () => {
      const dt = createDevTools();

      expect(dt).toHaveProperty('logRequest');
      expect(dt).toHaveProperty('getRequestLog');
      expect(dt).toHaveProperty('getStoreSnapshot');
      expect(dt).toHaveProperty('getEventHistory');
      expect(dt).toHaveProperty('isActive');
      expect(dt).toHaveProperty('toggle');
    });

    it('should be active in develop mode', () => {
      const dt = createDevTools();
      expect(dt.isActive()).toBe(true);
    });

    it('should be inactive in release mode', () => {
      jest.resetModules();
      global.wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'release' }
      });
      createDevTools = require('../../miniprogram/utils/devtools').createDevTools;

      const dt = createDevTools();
      expect(dt.isActive()).toBe(false);
    });

    it('should be inactive when getAccountInfoSync throws', () => {
      jest.resetModules();
      global.wx.getAccountInfoSync.mockImplementation(() => {
        throw new Error('not supported');
      });
      createDevTools = require('../../miniprogram/utils/devtools').createDevTools;

      const dt = createDevTools();
      expect(dt.isActive()).toBe(false);
    });
  });

  describe('logRequest', () => {
    it('should log request entries when active', () => {
      const dt = createDevTools();

      dt.logRequest({ url: '/api/users', method: 'GET', status: 200 });

      const log = dt.getRequestLog();
      expect(log).toHaveLength(1);
      expect(log[0].url).toBe('/api/users');
      expect(log[0].method).toBe('GET');
      expect(log[0].status).toBe(200);
      expect(log[0].timestamp).toEqual(expect.any(Number));
    });

    it('should not log requests when inactive', () => {
      jest.resetModules();
      global.wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'release' }
      });
      createDevTools = require('../../miniprogram/utils/devtools').createDevTools;

      const dt = createDevTools();
      dt.logRequest({ url: '/api/users', method: 'GET' });

      expect(dt.getRequestLog()).toHaveLength(0);
    });

    it('should limit log to 50 entries', () => {
      const dt = createDevTools();

      for (let i = 0; i < 55; i++) {
        dt.logRequest({ url: '/api/item/' + i, method: 'GET' });
      }

      expect(dt.getRequestLog()).toHaveLength(50);
      // First entry should be the 6th item (0-4 shifted out)
      expect(dt.getRequestLog()[0].url).toBe('/api/item/5');
    });

    it('should default method to GET and status to null', () => {
      const dt = createDevTools();

      dt.logRequest({ url: '/api/test' });

      const log = dt.getRequestLog();
      expect(log[0].method).toBe('GET');
      expect(log[0].status).toBe(null);
    });
  });

  describe('getRequestLog', () => {
    it('should return a copy of the log array', () => {
      const dt = createDevTools();
      dt.logRequest({ url: '/api/test' });

      const log1 = dt.getRequestLog();
      const log2 = dt.getRequestLog();

      expect(log1).not.toBe(log2);
      expect(log1).toEqual(log2);
    });
  });

  describe('getStoreSnapshot', () => {
    it('should return store state when store is provided', () => {
      const mockStore = {
        getState: jest.fn().mockReturnValue({ count: 5, user: 'test' })
      };
      const dt = createDevTools({ store: mockStore });

      const snapshot = dt.getStoreSnapshot();

      expect(snapshot).toEqual({ count: 5, user: 'test' });
      expect(mockStore.getState).toHaveBeenCalled();
    });

    it('should return empty object when no store is provided', () => {
      const dt = createDevTools();

      expect(dt.getStoreSnapshot()).toEqual({});
    });
  });

  describe('getEventHistory', () => {
    it('should return event bus history when eventBus is provided', () => {
      const mockBus = {
        getHistory: jest.fn().mockReturnValue([
          { event: 'click', args: [], timestamp: 1000 }
        ])
      };
      const dt = createDevTools({ eventBus: mockBus });

      const history = dt.getEventHistory();

      expect(history).toEqual([{ event: 'click', args: [], timestamp: 1000 }]);
      expect(mockBus.getHistory).toHaveBeenCalled();
    });

    it('should return empty array when no eventBus is provided', () => {
      const dt = createDevTools();

      expect(dt.getEventHistory()).toEqual([]);
    });
  });

  describe('toggle', () => {
    it('should toggle active state from true to false', () => {
      const dt = createDevTools();
      expect(dt.isActive()).toBe(true);

      dt.toggle();

      expect(dt.isActive()).toBe(false);
    });

    it('should toggle active state from false to true', () => {
      const dt = createDevTools();
      dt.toggle(); // now false
      dt.toggle(); // now true

      expect(dt.isActive()).toBe(true);
    });
  });
});
