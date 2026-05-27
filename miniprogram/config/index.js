const DEFAULT_ENV_ID = 'your-cloud-env-id'
const { ENVIRONMENTS, resolveEnvConfig } = require('./env')

function getRuntimeConfig() {
  const env = resolveEnvConfig(DEFAULT_ENV_ID)

  return {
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

module.exports = {
  ...getRuntimeConfig(),
  ENVIRONMENTS,
  getRuntimeConfig
}
