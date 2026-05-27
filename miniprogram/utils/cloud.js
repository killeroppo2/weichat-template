const config = require('../config/index')

let initialized = false

function getEnvId() {
  const runtimeConfig = config.getRuntimeConfig()
  const { envId } = runtimeConfig.cloud

  if (!envId || envId === runtimeConfig.DEFAULT_ENV_ID) {
    return ''
  }

  return envId
}

function initCloud() {
  if (!wx.cloud) {
    return {
      available: false,
      configured: false,
      envId: '',
      message: '当前基础库不支持云开发，请升级微信开发者工具或基础库版本。'
    }
  }

  if (!initialized) {
    const runtimeConfig = config.getRuntimeConfig()
    const options = {
      traceUser: !!runtimeConfig.cloud.traceUser
    }
    const envId = getEnvId()

    if (envId) {
      options.env = envId
    }

    wx.cloud.init(options)
    initialized = true
  }

  return {
    available: true,
    configured: !!getEnvId(),
    envId: getEnvId(),
    message: getEnvId()
      ? ''
      : '当前未显式配置环境 ID，将使用开发者工具绑定的云开发环境。'
  }
}

function callFunction(name, data = {}) {
  if (!wx.cloud) {
    return Promise.reject(new Error('当前环境不支持云开发'))
  }

  if (!initialized) {
    initCloud()
  }

  return wx.cloud.callFunction({
    name,
    data
  })
}

module.exports = {
  initCloud,
  callFunction,
  getEnvId
}
