const { ROUTES } = require('../constants/routes')
const { ensureAuthorized } = require('../utils/auth')
const { redirectTo } = require('../utils/router')

module.exports = Behavior({
  methods: {
    requireAuth(options = {}) {
      const { redirect = true } = options
      const currentPages = getCurrentPages()
      const currentRoute = currentPages.length
        ? `/${currentPages[currentPages.length - 1].route}`
        : ROUTES.DASHBOARD

      return ensureAuthorized({
        redirect,
        redirectTo: currentRoute
      })
    },

    redirectIfGuest() {
      if (!this.requireAuth()) {
        redirectTo(ROUTES.LOGIN, {
          redirect: ROUTES.DASHBOARD
        }).catch(() => {})
        return false
      }

      return true
    }
  }
})
