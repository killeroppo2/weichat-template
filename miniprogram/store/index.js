const listeners = new Set()
const middlewares = []

const state = {
  userSession: null,
  appReady: false
}

/**
 * Get a shallow copy of the current store state.
 * @returns {import('../types').StoreState} Current state
 */
function getState() {
  return {
    ...state
  }
}

function resetState() {
  state.userSession = null
  state.appReady = false
  emitChange()
}

/**
 * Subscribe to state changes.
 * @param {function(import('../types').StoreState): void} listener - Callback on state change
 * @returns {function(): void} Unsubscribe function
 */
function subscribe(listener) {
  listeners.add(listener)

  return function unsubscribe() {
    listeners.delete(listener)
  }
}

function emitChange() {
  const currentState = getState()
  listeners.forEach((listener) => {
    listener(currentState)
  })
}

var rawSetState = function (patch) {
  Object.assign(state, patch || {})
  emitChange()
  return getState()
}

var wrappedSetState = rawSetState

function use(middleware) {
  middlewares.push(middleware)

  var storeApi = { getState, setState: rawSetState, subscribe }
  var chain = middlewares.map(function (mw) {
    return mw(storeApi)
  })

  var dispatch = chain.reduceRight(function (next, fn) {
    return fn(next)
  }, rawSetState)

  wrappedSetState = dispatch
}

/**
 * Update store state with a partial patch (merges into current state).
 * @param {Partial<import('../types').StoreState>} patch - State fields to update
 * @returns {import('../types').StoreState} Updated state
 */
function setState(patch = {}) {
  return wrappedSetState(patch)
}

module.exports = {
  getState,
  setState,
  resetState,
  subscribe,
  use
}
