const { ROUTES } = require('../constants/routes')
const { getCachedSession } = require('./token-store')
const { navigateTo, reLaunch } = require('./router')

function hasValidSession() {
  const session = getCachedSession()
  return !!(session && session.openid)
}

function ensureAuthorized(options = {}) {
  const {
    redirect = true,
    mode = 'navigateTo',
    redirectTo: redirectTarget = ROUTES.DASHBOARD
  } = options

  if (hasValidSession()) {
    return true
  }

  if (redirect) {
    const redirectMethod = mode === 'reLaunch' ? reLaunch : navigateTo
    redirectMethod(ROUTES.LOGIN, {
      redirect: redirectTarget
    }).catch(() => {})
  }

  return false
}

module.exports = {
  hasValidSession,
  ensureAuthorized
}
