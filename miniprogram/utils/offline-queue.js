/**
 * Offline request queue with persistence and auto-flush.
 * @module utils/offline-queue
 */

var idCounter = 0

function generateId() {
  idCounter++
  return 'req_' + Date.now() + '_' + idCounter
}

/**
 * Create an offline queue for requests.
 * @param {Object} [options]
 * @param {number} [options.maxSize=50] - Maximum queue size
 * @param {string} [options.storageKey='_offline_queue'] - Storage key for persistence
 * @param {boolean} [options.autoFlush=true] - Auto flush on network recovery
 * @param {Object} [options.networkMonitor] - Network monitor instance
 * @param {function} [options.executeFn] - Function to execute queued requests
 * @returns {{ enqueue: function, flush: function, getQueue: function, clear: function, size: function }}
 */
function createOfflineQueue(options) {
  var opts = options || {}
  var maxSize = opts.maxSize || 50
  var storageKey = opts.storageKey || '_offline_queue'
  var autoFlush = opts.autoFlush !== false
  var networkMonitor = opts.networkMonitor || null
  var executeFn = opts.executeFn || null
  var queue = []
  var flushing = false

  // Restore from storage
  try {
    var stored = wx.getStorageSync(storageKey)
    if (Array.isArray(stored)) {
      queue = stored
    }
  } catch (e) {
    queue = []
  }

  function persist() {
    try {
      wx.setStorageSync(storageKey, queue)
    } catch (e) {
      // Ignore storage errors
    }
  }

  function enqueue(request) {
    if (queue.length >= maxSize) {
      return false
    }

    var item = {
      id: generateId(),
      request: request,
      timestamp: Date.now(),
      retryCount: 0
    }

    queue.push(item)
    persist()
    return true
  }

  function flush() {
    if (flushing || queue.length === 0) {
      return Promise.resolve([])
    }

    if (!executeFn) {
      return Promise.resolve([])
    }

    flushing = true
    var items = queue.slice()
    var results = []

    function processNext(index) {
      if (index >= items.length) {
        flushing = false
        return Promise.resolve(results)
      }

      var item = items[index]
      return Promise.resolve()
        .then(function () {
          return executeFn(item.request)
        })
        .then(function (result) {
          results.push({ id: item.id, success: true, result: result })
          // Remove from queue
          var queueIndex = queue.indexOf(item)
          if (queueIndex !== -1) {
            queue.splice(queueIndex, 1)
          }
          persist()
          return processNext(index + 1)
        })
        .catch(function (error) {
          item.retryCount++
          results.push({ id: item.id, success: false, error: error })
          persist()
          return processNext(index + 1)
        })
    }

    return processNext(0)
  }

  function getQueue() {
    return queue.slice()
  }

  function clear() {
    queue = []
    persist()
  }

  function size() {
    return queue.length
  }

  // Auto flush on network recovery
  if (autoFlush && networkMonitor) {
    networkMonitor.onStatusChange(function (status) {
      if (status.isConnected) {
        flush()
      }
    })
  }

  return {
    enqueue: enqueue,
    flush: flush,
    getQueue: getQueue,
    clear: clear,
    size: size
  }
}

module.exports = {
  createOfflineQueue
}
