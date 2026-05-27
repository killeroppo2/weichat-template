const API_CODE = {
  SUCCESS: 0,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  BIZ_ERROR: 1000
}

const API_MESSAGE = {
  DEFAULT_ERROR: '服务开小差了，请稍后再试',
  NETWORK_ERROR: '网络异常，请检查网络后重试',
  UNAUTHORIZED: '登录状态失效，请重新登录',
  FORBIDDEN: '没有操作权限'
}

module.exports = {
  API_CODE,
  API_MESSAGE
}
