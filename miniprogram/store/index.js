const listeners = new Set()
const middlewares = []

const state = {
  userSession: null,
  appReady: false
}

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
