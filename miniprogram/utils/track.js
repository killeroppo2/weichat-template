const logger = require('./logger')

var pageViewTimestamps = {}

function track(eventName, payload = {}) {
  logger.info(`track:${eventName}`, payload)
}

/**
 * Track a page view with entry timestamp.
 * @param {string} pageName - Page identifier
 * @param {Object} [properties] - Additional properties
 */
function trackPageView(pageName, properties) {
  pageViewTimestamps[pageName] = Date.now()
  track('page_view', Object.assign({ page: pageName }, properties || {}))
}

/**
 * Track page leave with duration calculation.
 * @param {string} pageName - Page identifier
 */
function trackPageLeave(pageName) {
  var duration = 0
  if (pageViewTimestamps[pageName]) {
    duration = Date.now() - pageViewTimestamps[pageName]
    delete pageViewTimestamps[pageName]
  }
  track('page_leave', { page: pageName, duration: duration })
}

/**
 * Track a structured event.
 * @param {string} category - Event category
 * @param {string} action - Event action
 * @param {string} [label] - Event label
 * @param {number} [value] - Event value
 */
function trackEvent(category, action, label, value) {
  track('event', {
    category: category,
    action: action,
    label: label || '',
    value: value !== undefined ? value : null
  })
}

/**
 * Track performance timing.
 * @param {string} category - Timing category
 * @param {string} variable - Timing variable name
 * @param {number} duration - Duration in ms
 */
function trackTiming(category, variable, duration) {
  track('timing', {
    category: category,
    variable: variable,
    duration: duration
  })
}

/**
 * Track an error occurrence.
 * @param {Error|string} error - Error object or message
 * @param {Object} [context] - Additional context
 */
function trackError(error, context) {
  var message = error instanceof Error ? error.message : String(error)
  var stack = error instanceof Error ? error.stack : ''
  track('error', Object.assign({
    message: message,
    stack: stack
  }, context || {}))
}

module.exports = {
  track,
  trackPageView,
  trackPageLeave,
  trackEvent,
  trackTiming,
  trackError
}
