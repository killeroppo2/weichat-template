const listeners = new Set()

const state = {
  userSession: null,
  appReady: false
}

function getState() {
  return {
    ...state
  }
}

function setState(patch = {}) {
  Object.assign(state, patch)
  emitChange()
  return getState()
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

module.exports = {
  getState,
  setState,
  resetState,
  subscribe
}
