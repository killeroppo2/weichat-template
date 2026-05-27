// Global wx mock object for WeChat mini-program test environment
global.wx = {
  // Storage
  getStorageSync: jest.fn().mockReturnValue(''),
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
