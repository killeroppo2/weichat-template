jest.mock('../../miniprogram/utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  log: jest.fn()
}));

const { track } = require('../../miniprogram/utils/track');
const logger = require('../../miniprogram/utils/logger');

describe('utils/track', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls logger.info with track:{eventName} format', () => {
    track('page_view', { page: '/home' });
    expect(logger.info).toHaveBeenCalledWith('track:page_view', { page: '/home' });
  });

  it('calls logger.info with empty payload by default', () => {
    track('button_click');
    expect(logger.info).toHaveBeenCalledWith('track:button_click', {});
  });

  it('passes complex payload through', () => {
    const payload = { items: [1, 2, 3], nested: { key: 'value' } };
    track('purchase', payload);
    expect(logger.info).toHaveBeenCalledWith('track:purchase', payload);
  });
});
