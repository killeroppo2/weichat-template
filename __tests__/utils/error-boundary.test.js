const { createErrorBoundary, categorizeError } = require('../../miniprogram/utils/error-boundary');

describe('utils/error-boundary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getCurrentPages.mockReturnValue([{ route: 'pages/home/index' }]);
  });

  describe('categorizeError', () => {
    it('categorizes network errors (request:fail)', () => {
      expect(categorizeError({ message: 'request:fail timeout' })).toBe('network');
    });

    it('categorizes network errors (network keyword)', () => {
      expect(categorizeError({ message: 'Network Error' })).toBe('network');
    });

    it('categorizes network errors (timeout)', () => {
      expect(categorizeError({ message: 'Timeout exceeded' })).toBe('network');
    });

    it('categorizes network errors with errMsg', () => {
      expect(categorizeError({ errMsg: 'request:fail network' })).toBe('network');
    });

    it('categorizes business errors (non-zero code)', () => {
      expect(categorizeError({ code: 1001, message: 'biz error' })).toBe('business');
    });

    it('categorizes runtime errors (Error instances)', () => {
      expect(categorizeError(new Error('something broke'))).toBe('runtime');
    });

    it('categorizes unhandled errors (plain objects)', () => {
      expect(categorizeError({ some: 'thing' })).toBe('unhandled');
    });

    it('returns runtime for null/undefined', () => {
      expect(categorizeError(null)).toBe('runtime');
      expect(categorizeError(undefined)).toBe('runtime');
    });
  });

  describe('createErrorBoundary', () => {
    it('returns object with capture, getErrors, flush, onError', () => {
      const boundary = createErrorBoundary();
      expect(typeof boundary.capture).toBe('function');
      expect(typeof boundary.getErrors).toBe('function');
      expect(typeof boundary.flush).toBe('function');
      expect(typeof boundary.onError).toBe('function');
    });

    describe('capture', () => {
      it('captures an error with metadata', () => {
        const boundary = createErrorBoundary();
        const error = new Error('test');

        const entry = boundary.capture(error, { action: 'click' });

        expect(entry.error).toBe(error);
        expect(entry.category).toBe('runtime');
        expect(entry.context).toEqual({ action: 'click' });
        expect(entry.timestamp).toBeDefined();
        expect(entry.page).toBe('/pages/home/index');
        expect(entry.stack).toBeDefined();
      });

      it('stores the error in the queue', () => {
        const boundary = createErrorBoundary();
        boundary.capture(new Error('e1'));
        boundary.capture(new Error('e2'));

        const errors = boundary.getErrors();
        expect(errors.length).toBe(2);
      });

      it('notifies registered handlers', () => {
        const boundary = createErrorBoundary();
        const handler = jest.fn();
        boundary.onError(handler);

        const error = new Error('notify');
        boundary.capture(error);

        expect(handler).toHaveBeenCalledWith(expect.objectContaining({
          error: error,
          category: 'runtime'
        }));
      });

      it('does not throw if handler throws', () => {
        const boundary = createErrorBoundary();
        boundary.onError(function () { throw new Error('handler error'); });

        expect(() => boundary.capture(new Error('test'))).not.toThrow();
      });

      it('handles empty context gracefully', () => {
        const boundary = createErrorBoundary();
        const entry = boundary.capture(new Error('test'));
        expect(entry.context).toEqual({});
      });

      it('handles empty getCurrentPages', () => {
        getCurrentPages.mockReturnValue([]);
        const boundary = createErrorBoundary();
        const entry = boundary.capture(new Error('test'));
        expect(entry.page).toBe('');
      });
    });

    describe('getErrors', () => {
      it('returns a copy of the errors array', () => {
        const boundary = createErrorBoundary();
        boundary.capture(new Error('e1'));

        const errors1 = boundary.getErrors();
        const errors2 = boundary.getErrors();
        expect(errors1).not.toBe(errors2);
        expect(errors1).toEqual(errors2);
      });
    });

    describe('flush', () => {
      it('returns all errors and clears the queue', () => {
        const boundary = createErrorBoundary();
        boundary.capture(new Error('e1'));
        boundary.capture(new Error('e2'));

        const flushed = boundary.flush();
        expect(flushed.length).toBe(2);
        expect(boundary.getErrors().length).toBe(0);
      });

      it('returns empty array when no errors', () => {
        const boundary = createErrorBoundary();
        expect(boundary.flush()).toEqual([]);
      });
    });

    describe('onError', () => {
      it('returns a remove function', () => {
        const boundary = createErrorBoundary();
        const handler = jest.fn();
        const remove = boundary.onError(handler);

        expect(typeof remove).toBe('function');
      });

      it('remove function stops handler from being called', () => {
        const boundary = createErrorBoundary();
        const handler = jest.fn();
        const remove = boundary.onError(handler);

        remove();
        boundary.capture(new Error('test'));

        expect(handler).not.toHaveBeenCalled();
      });

      it('multiple handlers all receive errors', () => {
        const boundary = createErrorBoundary();
        const handler1 = jest.fn();
        const handler2 = jest.fn();
        boundary.onError(handler1);
        boundary.onError(handler2);

        boundary.capture(new Error('test'));

        expect(handler1).toHaveBeenCalledTimes(1);
        expect(handler2).toHaveBeenCalledTimes(1);
      });
    });
  });
});
