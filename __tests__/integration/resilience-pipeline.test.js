var { retry } = require('../../miniprogram/utils/retry')
var { createCircuitBreaker, STATE } = require('../../miniprogram/utils/circuit-breaker')

describe('integration: resilience pipeline (request + retry + circuit breaker)', function () {
  /**
   * Helper: wraps a request function with circuit breaker and retry.
   * Retry wraps circuit breaker execution so retries happen on failure,
   * and the circuit breaker tracks each attempt independently.
   */
  function createResilientRequest(requestFn, options) {
    var opts = options || {}
    var breaker = createCircuitBreaker({
      failureThreshold: opts.failureThreshold || 3,
      resetTimeout: opts.resetTimeout || 5000
    })

    function execute(requestOpts) {
      return breaker.execute(function () {
        return requestFn(requestOpts)
      })
    }

    function executeWithRetry(requestOpts, retryOpts) {
      var rOpts = retryOpts || {}
      return retry(
        function () {
          return execute(requestOpts)
        },
        {
          maxRetries: rOpts.maxRetries !== undefined ? rOpts.maxRetries : 2,
          baseDelay: rOpts.baseDelay !== undefined ? rOpts.baseDelay : 1,
          shouldRetry: function (error) {
            if (error && error.message && error.message.indexOf('Circuit breaker is OPEN') !== -1) {
              return false
            }
            if (error && error.message && error.message.indexOf('HALF_OPEN') !== -1) {
              return false
            }
            return true
          }
        }
      )
    }

    return {
      execute: execute,
      executeWithRetry: executeWithRetry,
      getCircuitState: function () { return breaker.getState() },
      resetCircuit: function () { breaker.reset() }
    }
  }

  it('should succeed on first attempt when request succeeds', async function () {
    var requestFn = jest.fn().mockResolvedValue({ data: 'ok' })
    var pipeline = createResilientRequest(requestFn, { failureThreshold: 3 })

    var result = await pipeline.execute({ url: '/api/test' })
    expect(result).toEqual({ data: 'ok' })
    expect(requestFn).toHaveBeenCalledTimes(1)
    expect(pipeline.getCircuitState()).toBe(STATE.CLOSED)
  })

  it('should retry on failure and succeed on subsequent attempt', async function () {
    var requestFn = jest.fn()
      .mockRejectedValueOnce(new Error('network error'))
      .mockResolvedValue({ data: 'recovered' })

    var pipeline = createResilientRequest(requestFn, { failureThreshold: 5 })

    var result = await pipeline.executeWithRetry({ url: '/api/test' }, { maxRetries: 3, baseDelay: 1 })

    expect(result).toEqual({ data: 'recovered' })
    expect(requestFn).toHaveBeenCalledTimes(2)
    expect(pipeline.getCircuitState()).toBe(STATE.CLOSED)
  })

  it('should open circuit after threshold consecutive failures', async function () {
    var requestFn = jest.fn().mockRejectedValue(new Error('server error'))

    var pipeline = createResilientRequest(requestFn, { failureThreshold: 3 })

    // Each execute call records one failure in the circuit breaker
    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('server error')
    expect(pipeline.getCircuitState()).toBe(STATE.CLOSED)

    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('server error')
    expect(pipeline.getCircuitState()).toBe(STATE.CLOSED)

    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('server error')
    expect(pipeline.getCircuitState()).toBe(STATE.OPEN)
  })

  it('should reject immediately when circuit is open without calling request function', async function () {
    var requestFn = jest.fn().mockRejectedValue(new Error('server error'))

    var pipeline = createResilientRequest(requestFn, { failureThreshold: 2 })

    // Trip the circuit with 2 failures
    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('server error')
    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('server error')
    expect(pipeline.getCircuitState()).toBe(STATE.OPEN)

    // Subsequent request rejected immediately - request function not called
    var callsBefore = requestFn.mock.calls.length
    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('Circuit breaker is OPEN')
    expect(requestFn.mock.calls.length).toBe(callsBefore)
  })

  it('should stop retrying once circuit opens', async function () {
    var requestFn = jest.fn().mockRejectedValue(new Error('server error'))

    var pipeline = createResilientRequest(requestFn, { failureThreshold: 2 })

    // With retry: first attempt fails (count=1), retry fails (count=2, circuit opens)
    // Further retries see OPEN circuit and stop
    await expect(
      pipeline.executeWithRetry({ url: '/api/test' }, { maxRetries: 5, baseDelay: 1 })
    ).rejects.toThrow('Circuit breaker is OPEN')

    expect(pipeline.getCircuitState()).toBe(STATE.OPEN)
    // Only 2 calls made to the actual request function before circuit opened
    expect(requestFn).toHaveBeenCalledTimes(2)
  })

  it('should allow trial request after reset timeout (half-open)', async function () {
    jest.useFakeTimers()

    var requestFn = jest.fn().mockRejectedValue(new Error('server error'))
    var pipeline = createResilientRequest(requestFn, { failureThreshold: 2, resetTimeout: 5000 })

    // Trip the circuit
    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('server error')
    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('server error')
    expect(pipeline.getCircuitState()).toBe(STATE.OPEN)

    // Advance past reset timeout
    jest.advanceTimersByTime(5001)
    expect(pipeline.getCircuitState()).toBe(STATE.HALF_OPEN)

    // Trial request with a successful response
    requestFn.mockResolvedValueOnce({ data: 'recovered' })
    var result = await pipeline.execute({ url: '/api/test' })
    expect(result).toEqual({ data: 'recovered' })
    expect(pipeline.getCircuitState()).toBe(STATE.CLOSED)

    jest.useRealTimers()
  })

  it('should re-open circuit if trial request fails in half-open state', async function () {
    jest.useFakeTimers()

    var requestFn = jest.fn().mockRejectedValue(new Error('still broken'))
    var pipeline = createResilientRequest(requestFn, { failureThreshold: 2, resetTimeout: 5000 })

    // Trip the circuit
    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('still broken')
    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('still broken')
    expect(pipeline.getCircuitState()).toBe(STATE.OPEN)

    // Advance past reset timeout
    jest.advanceTimersByTime(5001)
    expect(pipeline.getCircuitState()).toBe(STATE.HALF_OPEN)

    // Trial request fails -> circuit re-opens
    await expect(pipeline.execute({ url: '/api/test' })).rejects.toThrow('still broken')
    expect(pipeline.getCircuitState()).toBe(STATE.OPEN)

    jest.useRealTimers()
  })

  it('full lifecycle: closed -> open -> half-open -> closed', async function () {
    jest.useFakeTimers()

    var callCount = 0
    var requestFn = jest.fn(function () {
      callCount++
      if (callCount <= 2) {
        return Promise.reject(new Error('transient failure'))
      }
      return Promise.resolve({ data: 'success' })
    })

    var pipeline = createResilientRequest(requestFn, { failureThreshold: 2, resetTimeout: 3000 })

    // Phase 1: CLOSED -> 2 failures -> OPEN
    await expect(pipeline.execute({ url: '/api' })).rejects.toThrow('transient failure')
    await expect(pipeline.execute({ url: '/api' })).rejects.toThrow('transient failure')
    expect(pipeline.getCircuitState()).toBe(STATE.OPEN)

    // Phase 2: OPEN - immediate rejection
    await expect(pipeline.execute({ url: '/api' })).rejects.toThrow('Circuit breaker is OPEN')

    // Phase 3: reset timeout -> HALF_OPEN
    jest.advanceTimersByTime(3001)
    expect(pipeline.getCircuitState()).toBe(STATE.HALF_OPEN)

    // Phase 4: trial succeeds -> CLOSED
    var result = await pipeline.execute({ url: '/api' })
    expect(result).toEqual({ data: 'success' })
    expect(pipeline.getCircuitState()).toBe(STATE.CLOSED)

    jest.useRealTimers()
  })
})
