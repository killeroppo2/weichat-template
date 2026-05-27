const store = require('./index')
const {
  ensureUserSession,
  clearUserSession
} = require('../services/user')

async function bootstrapSession() {
  try {
    const session = await ensureUserSession()
    store.setState({
      userSession: session,
      appReady: true
    })
    return session
  } catch (error) {
    store.setState({
      appReady: true
    })
    throw error
  }
}

async function refreshSession() {
  const session = await ensureUserSession({ forceRefresh: true })
  store.setState({
    userSession: session
  })
  return session
}

async function refreshSessionIfNeeded() {
  const currentState = store.getState()
  const session = currentState.userSession

  if (!session || !session.fetchedAt) {
    return refreshSession()
  }

  const expired = Date.now() - session.fetchedAt > 30 * 60 * 1000

  if (!expired) {
    return session
  }

  return refreshSession()
}

function logout() {
  clearUserSession()
  store.setState({
    userSession: null
  })
}

module.exports = {
  bootstrapSession,
  refreshSession,
  refreshSessionIfNeeded,
  logout
}
