/**
 * WebSocket constants for connection states and events.
 * @module constants/ws
 */

var WS_STATE = {
  DISCONNECTED: 'disconnected',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  RECONNECTING: 'reconnecting',
  DISCONNECTING: 'disconnecting'
}

var WS_EVENT = {
  OPEN: 'open',
  CLOSE: 'close',
  ERROR: 'error',
  MESSAGE: 'message',
  RECONNECT: 'reconnect',
  STATE_CHANGE: 'stateChange'
}

module.exports = {
  WS_STATE: WS_STATE,
  WS_EVENT: WS_EVENT
}
