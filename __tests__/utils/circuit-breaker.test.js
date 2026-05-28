const { createCircuitBreaker, STATE } = require('../../miniprogram/utils/circuit-breaker')

describe('circuit-breaker', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  describe('createCircuitBreaker', () => {
    it('should return circuit breaker API', () => {
      const breaker = createCircuitBreaker()
      expect(breaker.execute).toBeInstanceOf(Function)
      expect(breaker.getState).toBeInstanceOf(Function)
      expect(breaker.reset).toBeInstanceOf(Function)
    })

    it('should start in CLOSED state', () => {
      const breaker = createCircuitBreaker()
      expect(breaker.getState()).toBe(STATE.CLOSED)
    })
  })

  describe('STATE constants', () => {
    it('should export state constants', () => {
      expect(STATE.CLOSED).toBe('CLOSED')
      expect(STATE.OPEN).toBe('OPEN')
      expect(STATE.HALF_OPEN).toBe('HALF_OPEN')
    })
  })

  describe('execute - CLOSED state', () => {
    it('should execute function and return result', async () => {
      const breaker = createCircuitBreaker()
      const result = await breaker.execute(() => Promise.resolve('success'))
      expect(result).toBe('success')
    })

    it('should stay closed on occasional failures', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 3 })

      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})

      expect(breaker.getState()).toBe(STATE.CLOSED)
    })

    it('should open after reaching failure threshold', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 3 })

      for (let i = 0; i < 3; i++) {
        await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      }

      expect(breaker.getState()).toBe(STATE.OPEN)
    })

    it('should reset failure count on success', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 3 })

      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.resolve('ok'))

      // Should not open after one more failure
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      expect(breaker.getState()).toBe(STATE.CLOSED)
    })
  })

  describe('execute - OPEN state', () => {
    it('should reject immediately when open', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 2 })

      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})

      const fn = jest.fn()
      await expect(breaker.execute(fn)).rejects.toThrow('Circuit breaker is OPEN')
      expect(fn).not.toHaveBeenCalled()
    })
  })

  describe('HALF_OPEN state', () => {
    it('should transition to HALF_OPEN after resetTimeout', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 2, resetTimeout: 5000 })

      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      expect(breaker.getState()).toBe(STATE.OPEN)

      jest.advanceTimersByTime(5000)
      expect(breaker.getState()).toBe(STATE.HALF_OPEN)
    })

    it('should close on success in HALF_OPEN', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 2, resetTimeout: 5000 })

      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})

      jest.advanceTimersByTime(5000)
      await breaker.execute(() => Promise.resolve('ok'))

      expect(breaker.getState()).toBe(STATE.CLOSED)
    })

    it('should reopen on failure in HALF_OPEN', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 2, resetTimeout: 5000 })

      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})

      jest.advanceTimersByTime(5000)
      await breaker.execute(() => Promise.reject(new Error('fail again'))).catch(() => {})

      expect(breaker.getState()).toBe(STATE.OPEN)
    })

    it('should limit attempts in HALF_OPEN', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 2, resetTimeout: 5000, halfOpenMax: 1 })

      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})

      jest.advanceTimersByTime(5000)

      // First attempt allowed
      const p1 = breaker.execute(() => new Promise(() => {})) // pending

      // Second attempt rejected
      await expect(breaker.execute(() => Promise.resolve('ok'))).rejects.toThrow('max attempts')
    })
  })

  describe('reset', () => {
    it('should reset to CLOSED state', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 2 })

      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      expect(breaker.getState()).toBe(STATE.OPEN)

      breaker.reset()
      expect(breaker.getState()).toBe(STATE.CLOSED)
    })

    it('should allow execution after reset', async () => {
      const breaker = createCircuitBreaker({ failureThreshold: 2 })

      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})
      await breaker.execute(() => Promise.reject(new Error('fail'))).catch(() => {})

      breaker.reset()
      const result = await breaker.execute(() => Promise.resolve('works'))
      expect(result).toBe('works')
    })
  })
})
