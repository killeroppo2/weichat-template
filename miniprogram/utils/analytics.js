/**
 * Higher-level analytics facade with funnel tracking and batch queue.
 * @module utils/analytics
 */

/**
 * Module-level singleton state for user properties.
 * All callers in the same runtime share this state. Use resetUserProperties() to clear
 * between logical sessions (e.g., on logout) or in test teardown to avoid cross-test contamination.
 * @type {Object.<string, *>}
 */
var userProperties = {}

/**
 * Create a funnel tracker for multi-step flows.
 * @param {string} name - Funnel name
 * @param {string[]} steps - Ordered array of step names
 * @returns {{ step: function, complete: function, getProgress: function, getDropoff: function }}
 */
function createFunnel(name, steps) {
  if (!name || !Array.isArray(steps) || steps.length === 0) {
    throw new Error('Funnel requires a name and non-empty steps array')
  }

  var completed = {}
  var stepTimestamps = {}

  function step(stepName, properties) {
    var index = steps.indexOf(stepName)
    if (index === -1) {
      return false
    }
    completed[stepName] = true
    stepTimestamps[stepName] = Date.now()
    return true
  }

  function complete() {
    var lastStep = steps[steps.length - 1]
    completed[lastStep] = true
    stepTimestamps[lastStep] = Date.now()
  }

  function getProgress() {
    var completedCount = 0
    for (var i = 0; i < steps.length; i++) {
      if (completed[steps[i]]) {
        completedCount++
      }
    }
    return {
      name: name,
      totalSteps: steps.length,
      completedSteps: completedCount,
      percentage: Math.round((completedCount / steps.length) * 100),
      currentStep: completedCount < steps.length ? steps[completedCount] : null
    }
  }

  function getDropoff() {
    var dropoffStep = null
    for (var i = 0; i < steps.length; i++) {
      if (!completed[steps[i]]) {
        dropoffStep = steps[i]
        break
      }
    }
    return {
      name: name,
      dropoffStep: dropoffStep,
      completedSteps: Object.keys(completed).length,
      isComplete: Object.keys(completed).length === steps.length
    }
  }

  return {
    step: step,
    complete: complete,
    getProgress: getProgress,
    getDropoff: getDropoff
  }
}

/**
 * Create a batch event queue for efficient analytics reporting.
 * @param {Object} [options]
 * @param {number} [options.maxSize=20] - Max events before auto-flush
 * @param {number} [options.flushInterval=30000] - Flush interval in ms
 * @param {function} [options.onFlush] - Callback when queue is flushed
 * @returns {{ push: function, flush: function, size: function, destroy: function }}
 */
function createBatchQueue(options) {
  var opts = options || {}
  var maxSize = opts.maxSize || 20
  var flushInterval = opts.flushInterval || 30000
  var onFlush = opts.onFlush || null
  var queue = []
  var timer = null

  function startTimer() {
    if (flushInterval > 0 && !timer) {
      timer = setInterval(function () {
        if (queue.length > 0) {
          flush()
        }
      }, flushInterval)
    }
  }

  function flush() {
    if (queue.length === 0) {
      return []
    }
    var events = queue.slice()
    queue = []
    if (typeof onFlush === 'function') {
      onFlush(events)
    }
    return events
  }

  function push(event) {
    queue.push({
      event: event,
      timestamp: Date.now()
    })
    if (queue.length >= maxSize) {
      flush()
    }
  }

  function size() {
    return queue.length
  }

  function destroy() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    queue = []
  }

  startTimer()

  return {
    push: push,
    flush: flush,
    size: size,
    destroy: destroy
  }
}

/**
 * Set user-level properties for analytics.
 * @param {Object} properties - User properties to store
 */
function setUserProperties(properties) {
  if (properties && typeof properties === 'object') {
    Object.keys(properties).forEach(function (key) {
      userProperties[key] = properties[key]
    })
  }
}

/**
 * Get current user properties.
 * @returns {Object} User properties
 */
function getUserProperties() {
  return Object.assign({}, userProperties)
}

/**
 * Reset user properties (useful for logout).
 */
function resetUserProperties() {
  userProperties = {}
}

module.exports = {
  createFunnel: createFunnel,
  createBatchQueue: createBatchQueue,
  setUserProperties: setUserProperties,
  getUserProperties: getUserProperties,
  resetUserProperties: resetUserProperties
}
