const { retry } = require('../../miniprogram/utils/retry');

describe('utils/retry', () => {
  it('resolves immediately on first success', async () => {
    const fn = jest.fn().mockResolvedValue('ok');
    const result = await retry(fn);
    expect(result).toBe('ok');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('retries on failure and rejects after maxRetries exhausted', async () => {
    const fn = jest.fn()
      .mockRejectedValueOnce(new Error('fail1'))
      .mockRejectedValueOnce(new Error('fail2'))
      .mockRejectedValueOnce(new Error('fail3'));

    await expect(
      retry(fn, { maxRetries: 3, baseDelay: 1 })
    ).rejects.toThrow('fail3');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('resolves on successful retry', async () => {
    const fn = jest.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValueOnce('success');

    const result = await retry(fn, { maxRetries: 3, baseDelay: 1 });
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('uses exponential backoff (delay increases per attempt)', async () => {
    const timestamps = [];
    const fn = jest.fn().mockImplementation(() => {
      timestamps.push(Date.now());
      if (timestamps.length < 3) {
        return Promise.reject(new Error('retry'));
      }
      return Promise.resolve('done');
    });

    const result = await retry(fn, { maxRetries: 5, baseDelay: 20 });
    expect(result).toBe('done');
    expect(fn).toHaveBeenCalledTimes(3);

    // First retry delay: 20ms, second retry delay: 40ms
    const delay1 = timestamps[1] - timestamps[0];
    const delay2 = timestamps[2] - timestamps[1];
    expect(delay1).toBeGreaterThanOrEqual(15); // ~20ms
    expect(delay2).toBeGreaterThanOrEqual(30); // ~40ms
    expect(delay2).toBeGreaterThan(delay1);
  });

  it('respects shouldRetry predicate returning false', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('specific'));
    const shouldRetry = jest.fn().mockReturnValue(false);

    await expect(
      retry(fn, { maxRetries: 5, baseDelay: 1, shouldRetry })
    ).rejects.toThrow('specific');
    expect(fn).toHaveBeenCalledTimes(1);
    expect(shouldRetry).toHaveBeenCalledWith(expect.any(Error), 1);
  });

  it('passes error and attempt to shouldRetry', async () => {
    const error1 = new Error('e1');
    const fn = jest.fn()
      .mockRejectedValueOnce(error1)
      .mockResolvedValueOnce('ok');
    const shouldRetry = jest.fn().mockReturnValue(true);

    const result = await retry(fn, { maxRetries: 3, baseDelay: 1, shouldRetry });
    expect(result).toBe('ok');
    expect(shouldRetry).toHaveBeenCalledWith(error1, 1);
  });

  it('uses default maxRetries of 3', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('fail'));

    await expect(
      retry(fn, { baseDelay: 1 })
    ).rejects.toThrow('fail');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('rejects immediately if maxRetries is 1', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('one'));

    await expect(
      retry(fn, { maxRetries: 1, baseDelay: 1 })
    ).rejects.toThrow('one');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('uses default baseDelay of 1000ms', async () => {
    const start = Date.now();
    const fn = jest.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValueOnce('ok');

    const result = await retry(fn, { maxRetries: 3 });
    const elapsed = Date.now() - start;
    expect(result).toBe('ok');
    expect(elapsed).toBeGreaterThanOrEqual(900);
  }, 5000);
});
