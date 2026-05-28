/**
 * Event name constants for the event bus.
 * @module constants/events
 */

var EVENTS = {
  USER_LOGIN: 'user:login',
  USER_LOGOUT: 'user:logout',
  SESSION_REFRESH: 'session:refresh',
  ORDER_CREATED: 'order:created',
  ORDER_UPDATED: 'order:updated',
  ORDER_DELETED: 'order:deleted',
  NETWORK_CHANGE: 'network:change',
  NETWORK_ONLINE: 'network:online',
  NETWORK_OFFLINE: 'network:offline',
  THEME_CHANGE: 'theme:change',
  APP_SHOW: 'app:show',
  APP_HIDE: 'app:hide',
  PAGE_READY: 'page:ready',
  DATA_SYNC: 'data:sync',
  ERROR_OCCURRED: 'error:occurred'
}

module.exports = {
  EVENTS
}
