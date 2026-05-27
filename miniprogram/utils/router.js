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

function route(method, path, params = {}) {
  return new Promise((resolve, reject) => {
    wx[method]({
      url: buildUrl(path, params),
      success: resolve,
      fail: reject
    })
  })
}

function navigateTo(path, params = {}) {
  return route('navigateTo', path, params)
}

function redirectTo(path, params = {}) {
  return route('redirectTo', path, params)
}

function reLaunch(path, params = {}) {
  return route('reLaunch', path, params)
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
  navigateBack
}
