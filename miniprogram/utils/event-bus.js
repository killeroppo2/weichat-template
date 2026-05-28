/**
 * Typed event bus with wildcard support, history, and leak detection.
 * @module utils/event-bus
 */

var MAX_LISTENERS_WARNING = 10
var DEFAULT_HISTORY_SIZE = 20

/**
 * Create an event bus.
 * @param {Object} [options]
 * @param {number} [options.historySize=20] - Number of events to keep in history
 * @returns {{ on: function, once: function, off: function, emit: function, offAll: function, clear: function, getListenerCount: function, getHistory: function }}
 */
function createEventBus(options) {
  var opts = options || {}
  var historySize = opts.historySize || DEFAULT_HISTORY_SIZE
  var listeners = {}
  var history = []

  function on(event, handler) {
    if (typeof handler !== 'function') return

    if (!listeners[event]) {
      listeners[event] = []
    }

    listeners[event].push(handler)

    // Memory leak warning
    if (event !== '*' && listeners[event].length > MAX_LISTENERS_WARNING) {
      console.warn(
        'Event "' + event + '" has ' + listeners[event].length +
        ' listeners. Possible memory leak detected.'
      )
    }
  }

  function once(event, handler) {
    if (typeof handler !== 'function') return

    function wrapper() {
      off(event, wrapper)
      handler.apply(null, arguments)
    }
    wrapper._original = handler
    on(event, wrapper)
  }

  function off(event, handler) {
    if (!listeners[event]) return

    if (!handler) {
      delete listeners[event]
      return
    }

    listeners[event] = listeners[event].filter(function (h) {
      return h !== handler && h._original !== handler
    })

    if (listeners[event].length === 0) {
      delete listeners[event]
    }
  }

  function emit(event) {
    var args = Array.prototype.slice.call(arguments, 1)

    // Store in history
    history.push({ event: event, args: args, timestamp: Date.now() })
    if (history.length > historySize) {
      history.shift()
    }

    // Call specific listeners
    var eventListeners = listeners[event]
    if (eventListeners) {
      eventListeners.slice().forEach(function (handler) {
        try {
          handler.apply(null, args)
        } catch (e) {
          // Swallow handler errors
        }
      })
    }

    // Call wildcard listeners
    var wildcardListeners = listeners['*']
    if (wildcardListeners) {
      wildcardListeners.slice().forEach(function (handler) {
        try {
          handler.apply(null, [event].concat(args))
        } catch (e) {
          // Swallow handler errors
        }
      })
    }
  }

  function offAll(event) {
    if (event) {
      delete listeners[event]
    } else {
      listeners = {}
    }
  }

  function clear() {
    listeners = {}
    history = []
  }

  function getListenerCount(event) {
    if (event) {
      return (listeners[event] || []).length
    }
    var count = 0
    Object.keys(listeners).forEach(function (key) {
      count += listeners[key].length
    })
    return count
  }

  function getHistory() {
    return history.slice()
  }

  return {
    on: on,
    once: once,
    off: off,
    emit: emit,
    offAll: offAll,
    clear: clear,
    getListenerCount: getListenerCount,
    getHistory: getHistory
  }
}

module.exports = {
  createEventBus
}
