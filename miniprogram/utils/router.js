const { createGuardChain } = require('./router-guard')

const guardChain = createGuardChain()

function toQueryString(params = {}) {
  return Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&')
}

function buildUrl(path, params = {}) {
  const queryString = toQueryString(params)
  return queryString ? `${path}?${queryString}` : path
}

function getCurrentRoute() {
  const pages = getCurrentPages()
  if (pages.length > 0) {
    return '/' + pages[pages.length - 1].route
  }
  return ''
}

function routeWithGuards(method, path, params) {
  const from = getCurrentRoute()
  const to = path
  const guardResult = guardChain.runBeforeGuards(to, from)

  if (!guardResult.allowed) {
    if (guardResult.redirect) {
      return route(method, guardResult.redirect, {})
    }
    return Promise.reject({ errMsg: 'navigation cancelled by guard' })
  }

  return route(method, path, params).then(function (result) {
    guardChain.runAfterHooks(to, from)
    return result
  })
}

function route(method, path, params = {}) {
  return new Promise((resolve, reject) => {
    wx[method]({
      url: buildUrl(path, params),
      success: resolve,
      fail: reject
    })
  })
}

/**
 * Navigate to a new page with guard chain support.
 * @param {string} path - Target page path
 * @param {Object} [params={}] - Query parameters
 * @returns {Promise<*>} Navigation result
 */
function navigateTo(path, params = {}) {
  return routeWithGuards('navigateTo', path, params)
}

/**
 * Redirect to a page (replaces current page in stack).
 * @param {string} path - Target page path
 * @param {Object} [params={}] - Query parameters
 * @returns {Promise<*>} Navigation result
 */
function redirectTo(path, params = {}) {
  return routeWithGuards('redirectTo', path, params)
}

function reLaunch(path, params = {}) {
  return routeWithGuards('reLaunch', path, params)
}

function switchTab(path) {
  return new Promise((resolve, reject) => {
    wx.switchTab({
      url: path,
      success: resolve,
      fail: reject
    })
  })
}

function navigateBack(delta = 1) {
  return new Promise((resolve, reject) => {
    wx.navigateBack({
      delta,
      success: resolve,
      fail: reject
    })
  })
}

function navigateToSmart(path, params = {}) {
  const tabRoutes = [
    '/pages/dashboard/index',
    '/pages/profile/index'
  ]

  if (tabRoutes.includes(path)) {
    return switchTab(path)
  }

  return navigateTo(path, params)
}

module.exports = {
  buildUrl,
  navigateTo,
  navigateToSmart,
  redirectTo,
  reLaunch,
  switchTab,
  navigateBack,
  guardChain
}
