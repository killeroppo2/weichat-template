/**
 * Circuit breaker pattern for fault tolerance.
 * @module utils/circuit-breaker
 */

var STATE = {
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN'
}

/**
 * Create a circuit breaker.
 * @param {Object} [options]
 * @param {number} [options.failureThreshold=5] - Failures before opening
 * @param {number} [options.resetTimeout=30000] - Time before moving to half-open (ms)
 * @param {number} [options.halfOpenMax=1] - Max trial requests in half-open state
 * @returns {{ execute: function, getState: function, reset: function }}
 */
function createCircuitBreaker(options) {
  var opts = options || {}
  var failureThreshold = opts.failureThreshold || 5
  var resetTimeout = opts.resetTimeout || 30000
  var halfOpenMax = opts.halfOpenMax || 1

  var state = STATE.CLOSED
  var failureCount = 0
  var lastFailureTime = null
  var halfOpenAttempts = 0

  function getState() {
    if (state === STATE.OPEN) {
      // Check if we should move to half-open
      if (Date.now() - lastFailureTime >= resetTimeout) {
        state = STATE.HALF_OPEN
        halfOpenAttempts = 0
      }
    }
    return state
  }

  function reset() {
    state = STATE.CLOSED
    failureCount = 0
    lastFailureTime = null
    halfOpenAttempts = 0
  }

  function onSuccess() {
    if (state === STATE.HALF_OPEN) {
      reset()
    }
    failureCount = 0
  }

  function onFailure() {
    failureCount++
    lastFailureTime = Date.now()

    if (state === STATE.HALF_OPEN) {
      state = STATE.OPEN
      return
    }

    if (failureCount >= failureThreshold) {
      state = STATE.OPEN
    }
  }

  function execute(fn) {
    var currentState = getState()

    if (currentState === STATE.OPEN) {
      return Promise.reject(new Error('Circuit breaker is OPEN'))
    }

    if (currentState === STATE.HALF_OPEN) {
      if (halfOpenAttempts >= halfOpenMax) {
        return Promise.reject(new Error('Circuit breaker is HALF_OPEN - max attempts reached'))
      }
      halfOpenAttempts++
    }

    return Promise.resolve()
      .then(function () {
        return fn()
      })
      .then(function (result) {
        onSuccess()
        return result
      })
      .catch(function (error) {
        onFailure()
        return Promise.reject(error)
      })
  }

  return {
    execute: execute,
    getState: getState,
    reset: reset
  }
}

module.exports = {
  createCircuitBreaker,
  STATE
}
