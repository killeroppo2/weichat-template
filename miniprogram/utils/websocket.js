/**
 * WebSocket utility with auto-reconnect, heartbeat, and message queue.
 * @module utils/websocket
 */

var WS_CONSTANTS = require('../constants/ws')
var WS_STATE = WS_CONSTANTS.WS_STATE
var WS_EVENT = WS_CONSTANTS.WS_EVENT

/**
 * Create a managed WebSocket connection.
 * @param {Object} options
 * @param {string} options.url - WebSocket URL
 * @param {string[]} [options.protocols] - Sub-protocols
 * @param {boolean} [options.reconnect=true] - Auto reconnect on unexpected close
 * @param {number} [options.reconnectInterval=1000] - Base reconnect interval in ms
 * @param {number} [options.reconnectMax=5] - Max reconnect attempts
 * @param {number} [options.heartbeatInterval=30000] - Heartbeat interval in ms
 * @param {string} [options.heartbeatMessage='ping'] - Heartbeat message
 * @param {number} [options.heartbeatTimeout=5000] - Heartbeat pong timeout
 * @param {string} [options.heartbeatResponse='pong'] - Expected pong response message
 * @returns {{ connect: function, disconnect: function, send: function, on: function, off: function, getState: function, destroy: function }}
 */
function createWebSocket(options) {
  var opts = options || {}
  var url = opts.url || ''
  var protocols = opts.protocols || undefined
  var shouldReconnect = opts.reconnect !== false
  var reconnectInterval = opts.reconnectInterval || 1000
  var reconnectMax = opts.reconnectMax || 5
  var heartbeatInterval = opts.heartbeatInterval || 30000
  var heartbeatMessage = opts.heartbeatMessage || 'ping'
  var heartbeatTimeout = opts.heartbeatTimeout || 5000
  var heartbeatResponse = opts.heartbeatResponse || 'pong'

  var state = WS_STATE.DISCONNECTED
  var socketTask = null
  var reconnectAttempts = 0
  var reconnectTimer = null
  var heartbeatTimer = null
  var heartbeatTimeoutTimer = null
  var messageQueue = []
  var listeners = {}
  var destroyed = false

  function setState(newState) {
    var oldState = state
    state = newState
    emit(WS_EVENT.STATE_CHANGE, { from: oldState, to: newState })
  }

  function on(event, handler) {
    if (typeof handler !== 'function') {
      return
    }
    if (!listeners[event]) {
      listeners[event] = []
    }
    listeners[event].push(handler)
  }

  function off(event, handler) {
    if (!listeners[event]) {
      return
    }
    if (!handler) {
      listeners[event] = []
      return
    }
    var index = listeners[event].indexOf(handler)
    if (index !== -1) {
      listeners[event].splice(index, 1)
    }
  }

  function emit(event, data) {
    var handlers = listeners[event]
    if (!handlers) {
      return
    }
    for (var i = 0; i < handlers.length; i++) {
      try {
        handlers[i](data)
      } catch (e) {
        // Swallow listener errors
      }
    }
  }

  function flushMessageQueue() {
    while (messageQueue.length > 0 && state === WS_STATE.CONNECTED && socketTask) {
      var msg = messageQueue.shift()
      doSend(msg)
    }
  }

  function doSend(data) {
    if (!socketTask) {
      return
    }
    var message = typeof data === 'string' ? data : JSON.stringify(data)
    socketTask.send({ data: message })
  }

  function startHeartbeat() {
    stopHeartbeat()
    if (heartbeatInterval <= 0) {
      return
    }
    heartbeatTimer = setInterval(function () {
      if (state !== WS_STATE.CONNECTED) {
        return
      }
      doSend(heartbeatMessage)
      // Start timeout for pong
      heartbeatTimeoutTimer = setTimeout(function () {
        // No pong received, reconnect
        if (state === WS_STATE.CONNECTED) {
          handleUnexpectedClose()
        }
      }, heartbeatTimeout)
    }, heartbeatInterval)
  }

  function stopHeartbeat() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer)
      heartbeatTimer = null
    }
    if (heartbeatTimeoutTimer) {
      clearTimeout(heartbeatTimeoutTimer)
      heartbeatTimeoutTimer = null
    }
  }

  function resetHeartbeatTimeout() {
    if (heartbeatTimeoutTimer) {
      clearTimeout(heartbeatTimeoutTimer)
      heartbeatTimeoutTimer = null
    }
  }

  function handleUnexpectedClose() {
    stopHeartbeat()
    if (socketTask) {
      try {
        socketTask.close({})
      } catch (e) {
        // Ignore close errors
      }
      socketTask = null
    }
    if (shouldReconnect && !destroyed && reconnectAttempts < reconnectMax) {
      scheduleReconnect()
    } else {
      setState(WS_STATE.DISCONNECTED)
    }
  }

  function scheduleReconnect() {
    setState(WS_STATE.RECONNECTING)
    reconnectAttempts++
    // Exponential backoff
    var delay = reconnectInterval * Math.pow(2, reconnectAttempts - 1)
    reconnectTimer = setTimeout(function () {
      reconnectTimer = null
      emit(WS_EVENT.RECONNECT, { attempt: reconnectAttempts })
      connect()
    }, delay)
  }

  function connect() {
    if (destroyed) {
      return
    }
    if (state === WS_STATE.CONNECTED || state === WS_STATE.CONNECTING) {
      return
    }

    setState(WS_STATE.CONNECTING)

    var connectOpts = { url: url }
    if (protocols) {
      connectOpts.protocols = protocols
    }

    socketTask = wx.connectSocket(connectOpts)

    if (!socketTask) {
      setState(WS_STATE.DISCONNECTED)
      return
    }

    socketTask.onOpen(function () {
      setState(WS_STATE.CONNECTED)
      reconnectAttempts = 0
      emit(WS_EVENT.OPEN, {})
      flushMessageQueue()
      startHeartbeat()
    })

    socketTask.onMessage(function (res) {
      var data = res.data
      // Only reset heartbeat timeout on pong responses, not arbitrary messages
      if (data === heartbeatResponse) {
        resetHeartbeatTimeout()
      }
      emit(WS_EVENT.MESSAGE, data)
    })

    socketTask.onError(function (err) {
      emit(WS_EVENT.ERROR, err)
    })

    socketTask.onClose(function (res) {
      stopHeartbeat()
      socketTask = null
      emit(WS_EVENT.CLOSE, res)

      if (state === WS_STATE.DISCONNECTING) {
        setState(WS_STATE.DISCONNECTED)
      } else if (shouldReconnect && !destroyed && reconnectAttempts < reconnectMax) {
        scheduleReconnect()
      } else {
        setState(WS_STATE.DISCONNECTED)
      }
    })
  }

  function disconnect() {
    if (state === WS_STATE.DISCONNECTED || state === WS_STATE.DISCONNECTING) {
      return
    }

    setState(WS_STATE.DISCONNECTING)
    stopHeartbeat()

    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }

    if (socketTask) {
      try {
        socketTask.close({})
      } catch (e) {
        // Ignore
      }
      socketTask = null
      setState(WS_STATE.DISCONNECTED)
    } else {
      setState(WS_STATE.DISCONNECTED)
    }
  }

  function send(data) {
    if (state === WS_STATE.CONNECTED && socketTask) {
      doSend(data)
    } else {
      messageQueue.push(data)
    }
  }

  function getState() {
    return state
  }

  function destroy() {
    destroyed = true
    disconnect()
    messageQueue = []
    listeners = {}
  }

  return {
    connect: connect,
    disconnect: disconnect,
    send: send,
    on: on,
    off: off,
    getState: getState,
    destroy: destroy
  }
}

module.exports = {
  createWebSocket: createWebSocket
}
