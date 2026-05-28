// Global wx mock object for WeChat mini-program test environment
global.wx = {
  // Storage
  // WeChat's getStorageSync returns undefined for non-existent keys.
  // Using undefined here matches production behavior more closely.
  getStorageSync: jest.fn().mockReturnValue(undefined),
  setStorageSync: jest.fn(),
  removeStorageSync: jest.fn(),
  clearStorageSync: jest.fn(),

  // UI Feedback
  showToast: jest.fn(),
  showLoading: jest.fn(),
  hideLoading: jest.fn(),
  showModal: jest.fn().mockImplementation(function (opts) {
    if (opts && opts.success) {
      opts.success({ confirm: true });
    }
  }),

  // Navigation
  navigateTo: jest.fn().mockImplementation(function (opts) {
    if (opts && opts.success) {
      opts.success();
    }
  }),
  redirectTo: jest.fn().mockImplementation(function (opts) {
    if (opts && opts.success) {
      opts.success();
    }
  }),
  reLaunch: jest.fn().mockImplementation(function (opts) {
    if (opts && opts.success) {
      opts.success();
    }
  }),
  switchTab: jest.fn().mockImplementation(function (opts) {
    if (opts && opts.success) {
      opts.success();
    }
  }),
  navigateBack: jest.fn().mockImplementation(function (opts) {
    if (opts && opts.success) {
      opts.success();
    }
  }),

  // Network
  // Note: WeChat's wx.request invokes callbacks asynchronously. This mock calls
  // success synchronously for simplicity. Individual test files that need async
  // timing (e.g., loading-state transitions) should override this with a
  // process.nextTick-based implementation.
  request: jest.fn().mockImplementation(function (opts) {
    if (opts && opts.success) {
      opts.success({ statusCode: 200, data: { code: 0, data: {} } });
    }
  }),

  // Cloud
  cloud: {
    init: jest.fn(),
    callFunction: jest.fn().mockResolvedValue({}),
    uploadFile: jest.fn().mockResolvedValue({ fileID: '' })
  },

  // Account
  getAccountInfoSync: jest.fn().mockReturnValue({
    miniProgram: { envVersion: 'develop' }
  }),

  // Media
  chooseMedia: jest.fn().mockImplementation(function (opts) {
    if (opts && opts.success) {
      opts.success({ tempFiles: [{ tempFilePath: '/tmp/test.jpg' }] });
    }
  }),

  // Network status
  getNetworkType: jest.fn().mockImplementation(function (opts) {
    if (opts && opts.success) {
      opts.success({ networkType: 'wifi' });
    }
  }),
  onNetworkStatusChange: jest.fn(),
  offNetworkStatusChange: jest.fn(),

  // System info
  getSystemInfoSync: jest.fn().mockReturnValue({
    theme: 'light',
    platform: 'devtools',
    screenWidth: 375,
    screenHeight: 667
  }),

  // IntersectionObserver
  createIntersectionObserver: jest.fn().mockReturnValue({
    relativeToViewport: jest.fn().mockReturnThis(),
    observe: jest.fn(),
    disconnect: jest.fn()
  }),

  // WebSocket
  connectSocket: jest.fn().mockImplementation(function () {
    var handlers = {}
    return {
      onOpen: function (cb) { handlers.open = cb },
      onMessage: function (cb) { handlers.message = cb },
      onError: function (cb) { handlers.error = cb },
      onClose: function (cb) { handlers.close = cb },
      send: jest.fn(),
      close: jest.fn().mockImplementation(function () {
        if (handlers.close) {
          setTimeout(function () { handlers.close({}) }, 0)
        }
      }),
      _handlers: handlers
    }
  })
};

// Global getCurrentPages mock
global.getCurrentPages = jest.fn().mockReturnValue([{ route: 'pages/index/index' }]);

// Global Behavior mock - returns the config object so tests can access data/methods
global.Behavior = jest.fn().mockImplementation(function (config) {
  return config;
});

// Global Component mock - returns the config object
global.Component = jest.fn().mockImplementation(function (config) {
  return config;
});

// Global Page mock - returns the config object
global.Page = jest.fn().mockImplementation(function (config) {
  return config;
});

// Global App mock - returns the config object
global.App = jest.fn().mockImplementation(function (config) {
  return config;
});

// Global getApp mock
global.getApp = jest.fn().mockReturnValue({});
