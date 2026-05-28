/**
 * DevTools utility - only active in develop mode.
 * @module utils/devtools
 */

var MAX_REQUEST_LOG = 50

/**
 * Create a devtools instance.
 * @param {Object} [options]
 * @param {Object} [options.store] - Store instance with getState()
 * @param {Object} [options.eventBus] - Event bus instance with getHistory()
 * @returns {{ logRequest: function, getRequestLog: function, getStoreSnapshot: function, getEventHistory: function, isActive: function, toggle: function }}
 */
function createDevTools(options) {
  var opts = options || {}
  var store = opts.store || null
  var eventBus = opts.eventBus || null
  var active = false
  var requestLog = []

  // Check if running in develop mode
  try {
    var accountInfo = wx.getAccountInfoSync()
    active = accountInfo.miniProgram.envVersion === 'develop'
  } catch (_e) {
    active = false
  }

  function logRequest(config) {
    if (!active) return
    requestLog.push({
      url: config.url || '',
      method: config.method || 'GET',
      timestamp: Date.now(),
      status: config.status || null
    })
    if (requestLog.length > MAX_REQUEST_LOG) {
      requestLog.shift()
    }
  }

  function getRequestLog() {
    return requestLog.slice()
  }

  function getStoreSnapshot() {
    if (!store || !store.getState) return {}
    return store.getState()
  }

  function getEventHistory() {
    if (!eventBus || !eventBus.getHistory) return []
    return eventBus.getHistory()
  }

  function isActive() {
    return active
  }

  function toggle() {
    active = !active
  }

  return {
    logRequest: logRequest,
    getRequestLog: getRequestLog,
    getStoreSnapshot: getStoreSnapshot,
    getEventHistory: getEventHistory,
    isActive: isActive,
    toggle: toggle
  }
}

module.exports = {
  createDevTools: createDevTools
}
