const config = require('../config/index')
const { API_CODE, API_MESSAGE } = require('../constants/api')
const { getCachedUserSession } = require('../services/user')
const { ROUTES } = require('../constants/routes')

function normalizeUrl(baseUrl, url) {
  if (!url) {
    return ''
  }

  if (/^https?:\/\//.test(url)) {
    return url
  }

  if (!baseUrl) {
    return url
  }

  return `${baseUrl.replace(/\/$/, '')}/${url.replace(/^\//, '')}`
}

function shouldAttachAuthToken(withAuth) {
  return !!withAuth
}

function buildHeaders(header = {}, withAuth = false) {
  const headers = {
    'content-type': 'application/json',
    ...header
  }

  if (shouldAttachAuthToken(withAuth)) {
    const session = getCachedUserSession()

    if (session && session.openid) {
      headers.Authorization = `Bearer ${session.openid}`
    }
  }

  return headers
}

function handleUnauthorized() {
  const currentPages = getCurrentPages()
  const currentRoute = currentPages.length
    ? `/${currentPages[currentPages.length - 1].route}`
    : ROUTES.HOME

  wx.showToast({
    title: '登录状态失效',
    icon: 'none'
  })

  wx.navigateTo({
    url: `${ROUTES.LOGIN}?redirect=${encodeURIComponent(currentRoute)}`
  })
}

function normalizeResponsePayload(payload = {}, statusCode = 200) {
  if (payload && typeof payload === 'object' && Object.prototype.hasOwnProperty.call(payload, 'code')) {
    return payload
  }

  return {
    code: statusCode >= 200 && statusCode < 300 ? API_CODE.SUCCESS : API_CODE.BIZ_ERROR,
    message: '',
    data: payload
  }
}

function handleApiError(payload = {}, statusCode = 500) {
  const message =
    payload.message ||
    payload.msg ||
    (statusCode === 401
      ? API_MESSAGE.UNAUTHORIZED
      : statusCode === 403
        ? API_MESSAGE.FORBIDDEN
        : API_MESSAGE.DEFAULT_ERROR)

  wx.showToast({
    title: message,
    icon: 'none'
  })

  return {
    ...payload,
    statusCode,
    message
  }
}

function request(options = {}) {
  const runtimeConfig = config.getRuntimeConfig()
  const {
    url = '',
    method = 'GET',
    data = {},
    header = {},
    timeout = runtimeConfig.api.timeout,
    withAuth = false
  } = options

  return new Promise((resolve, reject) => {
    wx.request({
      url: normalizeUrl(runtimeConfig.api.baseUrl, url),
      method,
      data,
      header: buildHeaders(header, withAuth),
      timeout,
      success(res) {
        const { statusCode } = res
        const payload = normalizeResponsePayload(res.data, statusCode)

        if (statusCode >= 200 && statusCode < 300 && payload.code === API_CODE.SUCCESS) {
          resolve(payload.data)
          return
        }

        if (statusCode === 401 || payload.code === API_CODE.UNAUTHORIZED) {
          handleUnauthorized()
        }

        reject(handleApiError(payload, statusCode))
      },
      fail(error) {
        reject({
          ...error,
          message: API_MESSAGE.NETWORK_ERROR
        })
      }
    })
  })
}

module.exports = {
  request,
  normalizeUrl,
  buildHeaders
}
