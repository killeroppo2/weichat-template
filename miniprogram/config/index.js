const DEFAULT_ENV_ID = 'your-cloud-env-id'
const { ENVIRONMENTS, resolveEnvConfig } = require('./env')

let _cachedConfig = null

function getRuntimeConfig() {
  if (!_cachedConfig) {
    const env = resolveEnvConfig(DEFAULT_ENV_ID)

    _cachedConfig = {
      DEFAULT_ENV_ID,
      appName: '微信小程序标准模板',
      appDescription: '一个适合作为团队标准起点的微信小程序模板。',
      env,
      cloud: {
        envId: env.cloudEnvId,
        traceUser: true,
        defaultFunctionName: 'getOpenId'
      },
      api: {
        baseUrl: env.apiBaseUrl,
        timeout: 15000
      },
      features: {
        orderDataSource: 'mock',
        uploadProvider: 'mock'
      }
    }
  }

  return _cachedConfig
}

const config = getRuntimeConfig()

module.exports = {
  ...config,
  ENVIRONMENTS,
  getRuntimeConfig
}
