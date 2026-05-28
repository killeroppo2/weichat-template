const perf = require('../../miniprogram/utils/perf');

describe('utils/perf', () => {
  beforeEach(() => {
    perf.clearMetrics();
  });

  describe('mark', () => {
    it('creates a mark and returns timestamp', () => {
      const now = Date.now();
      const result = perf.mark('start');
      expect(result).toBeGreaterThanOrEqual(now);
    });
  });

  describe('measure', () => {
    it('measures duration between two marks', () => {
      const start = Date.now();
      perf.mark('start');

      // Simulate time passing by overriding
      const originalDateNow = Date.now;
      Date.now = jest.fn().mockReturnValue(start + 100);
      perf.mark('end');
      Date.now = originalDateNow;

      const entry = perf.measure('test-measure', 'start', 'end');
      expect(entry).not.toBeNull();
      expect(entry.name).toBe('test-measure');
      expect(entry.startMark).toBe('start');
      expect(entry.endMark).toBe('end');
      expect(entry.duration).toBeGreaterThanOrEqual(0);
    });

    it('returns null when startMark does not exist', () => {
      perf.mark('end');
      const entry = perf.measure('test', 'nonexistent', 'end');
      expect(entry).toBeNull();
    });

    it('returns null when endMark does not exist', () => {
      perf.mark('start');
      const entry = perf.measure('test', 'start', 'nonexistent');
      expect(entry).toBeNull();
    });

    it('adds measurement to metrics', () => {
      perf.mark('a');
      perf.mark('b');
      perf.measure('m1', 'a', 'b');

      const metrics = perf.getMetrics();
      expect(metrics.length).toBe(1);
      expect(metrics[0].name).toBe('m1');
    });
  });

  describe('timeFunction', () => {
    it('wraps a sync function and measures its duration', () => {
      const fn = function () { return 42; };
      const wrapped = perf.timeFunction(fn, 'myFn');

      const result = wrapped();
      expect(result).toBe(42);

      const metrics = perf.getMetrics();
      expect(metrics.length).toBe(1);
      expect(metrics[0].name).toBe('myFn');
      expect(metrics[0].duration).toBeGreaterThanOrEqual(0);
    });

    it('wraps an async function and measures its duration', async () => {
      const fn = function () { return Promise.resolve('async-result'); };
      const wrapped = perf.timeFunction(fn, 'asyncFn');

      const result = await wrapped();
      expect(result).toBe('async-result');

      const metrics = perf.getMetrics();
      expect(metrics.length).toBe(1);
      expect(metrics[0].name).toBe('asyncFn');
    });

    it('uses function name as label when not provided', () => {
      function namedFn() { return 1; }
      const wrapped = perf.timeFunction(namedFn);

      wrapped();
      const metrics = perf.getMetrics();
      expect(metrics[0].name).toBe('namedFn');
    });

    it('uses anonymous as fallback label', () => {
      const wrapped = perf.timeFunction(function () { return 1; });

      wrapped();
      const metrics = perf.getMetrics();
      expect(metrics[0].name).toBe('anonymous');
    });

    it('passes arguments to the wrapped function', () => {
      const fn = jest.fn().mockReturnValue('ok');
      const wrapped = perf.timeFunction(fn, 'test');

      wrapped('a', 'b', 'c');
      expect(fn).toHaveBeenCalledWith('a', 'b', 'c');
    });

    it('preserves this context', () => {
      const obj = {
        value: 99,
        fn: perf.timeFunction(function () { return this.value; }, 'ctxFn')
      };

      const result = obj.fn();
      expect(result).toBe(99);
    });
  });

  describe('getMetrics', () => {
    it('returns a copy of measurements', () => {
      perf.mark('x');
      perf.mark('y');
      perf.measure('m', 'x', 'y');

      const m1 = perf.getMetrics();
      const m2 = perf.getMetrics();
      expect(m1).not.toBe(m2);
      expect(m1).toEqual(m2);
    });

    it('returns empty array initially', () => {
      expect(perf.getMetrics()).toEqual([]);
    });
  });

  describe('clearMetrics', () => {
    it('clears all marks and measurements', () => {
      perf.mark('start');
      perf.mark('end');
      perf.measure('m', 'start', 'end');

      perf.clearMetrics();

      expect(perf.getMetrics()).toEqual([]);
      // Marks are also cleared
      expect(perf.measure('m2', 'start', 'end')).toBeNull();
    });
  });
});
