/**
 * Network status monitoring utility.
 * @module utils/network-monitor
 */

/**
 * Create a network monitor that tracks online/offline state.
 * @returns {{ isOnline: function, onStatusChange: function, offStatusChange: function, destroy: function }}
 */
function createNetworkMonitor() {
  var online = true
  var networkType = 'wifi'
  var callbacks = []
  var handler = null

  // Get initial state
  try {
    wx.getNetworkType({
      success: function (res) {
        networkType = res.networkType || 'wifi'
        online = networkType !== 'none'
      }
    })
  } catch (e) {
    // Default to online
  }

  // Listen for changes
  handler = function (res) {
    var wasOnline = online
    networkType = res.networkType || 'none'
    online = res.isConnected !== undefined ? res.isConnected : networkType !== 'none'

    if (wasOnline !== online) {
      callbacks.forEach(function (cb) {
        try {
          cb({ isConnected: online, networkType: networkType })
        } catch (e) {
          // Swallow callback errors
        }
      })
    }
  }

  wx.onNetworkStatusChange(handler)

  function isOnline() {
    return online
  }

  function getNetworkType() {
    return networkType
  }

  function onStatusChange(callback) {
    if (typeof callback === 'function') {
      callbacks.push(callback)
    }
  }

  function offStatusChange(callback) {
    var index = callbacks.indexOf(callback)
    if (index !== -1) {
      callbacks.splice(index, 1)
    }
  }

  function destroy() {
    callbacks = []
    if (handler && wx.offNetworkStatusChange) {
      wx.offNetworkStatusChange(handler)
    }
    handler = null
  }

  return {
    isOnline: isOnline,
    getNetworkType: getNetworkType,
    onStatusChange: onStatusChange,
    offStatusChange: offStatusChange,
    destroy: destroy
  }
}

module.exports = {
  createNetworkMonitor
}
