const logger = require('../../miniprogram/utils/logger');

describe('utils/logger', () => {
  let consoleSpy;

  beforeEach(() => {
    consoleSpy = {
      log: jest.spyOn(console, 'log').mockImplementation(),
      warn: jest.spyOn(console, 'warn').mockImplementation(),
      error: jest.spyOn(console, 'error').mockImplementation()
    };
  });

  afterEach(() => {
    consoleSpy.log.mockRestore();
    consoleSpy.warn.mockRestore();
    consoleSpy.error.mockRestore();
  });

  describe('log', () => {
    it('calls console.error when level is error', () => {
      logger.log('error', 'something failed', { code: 500 });
      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'error',
          message: 'something failed',
          meta: { code: 500 },
          timestamp: expect.any(Number)
        })
      );
    });

    it('calls console.warn when level is warn', () => {
      logger.log('warn', 'low disk', { percent: 90 });
      expect(consoleSpy.warn).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'warn',
          message: 'low disk',
          meta: { percent: 90 },
          timestamp: expect.any(Number)
        })
      );
    });

    it('calls console.log for info level', () => {
      logger.log('info', 'started', { pid: 1 });
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'info',
          message: 'started',
          meta: { pid: 1 },
          timestamp: expect.any(Number)
        })
      );
    });

    it('calls console.log for unknown levels', () => {
      logger.log('debug', 'trace data');
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'debug',
          message: 'trace data',
          meta: {},
          timestamp: expect.any(Number)
        })
      );
    });

    it('defaults meta to empty object', () => {
      logger.log('info', 'no meta');
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.objectContaining({
          meta: {}
        })
      );
    });
  });

  describe('info', () => {
    it('calls log with level info', () => {
      logger.info('hello', { key: 'val' });
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'info',
          message: 'hello',
          meta: { key: 'val' }
        })
      );
    });
  });

  describe('warn', () => {
    it('calls log with level warn', () => {
      logger.warn('warning', { detail: 'x' });
      expect(consoleSpy.warn).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'warn',
          message: 'warning',
          meta: { detail: 'x' }
        })
      );
    });
  });

  describe('error', () => {
    it('calls log with level error', () => {
      logger.error('crash', { stack: 'trace' });
      expect(consoleSpy.error).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'error',
          message: 'crash',
          meta: { stack: 'trace' }
        })
      );
    });
  });
});
