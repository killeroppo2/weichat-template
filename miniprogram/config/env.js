const ENVIRONMENTS = {
  develop: {
    key: 'develop',
    label: '开发环境',
    cloudEnvId: 'your-cloud-env-id',
    apiBaseUrl: ''
  },
  trial: {
    key: 'trial',
    label: '体验环境',
    cloudEnvId: 'your-cloud-env-id',
    apiBaseUrl: ''
  },
  release: {
    key: 'release',
    label: '正式环境',
    cloudEnvId: 'your-cloud-env-id',
    apiBaseUrl: ''
  }
}

function getRuntimeEnvVersion() {
  if (typeof wx === 'undefined' || !wx.getAccountInfoSync) {
    return 'develop'
  }

  try {
    const accountInfo = wx.getAccountInfoSync()
    return accountInfo.miniProgram.envVersion || 'develop'
  } catch (error) {
    return 'develop'
  }
}

function resolveEnvConfig(defaultEnvId) {
  const envVersion = getRuntimeEnvVersion()
  const envConfig = ENVIRONMENTS[envVersion] || ENVIRONMENTS.develop

  return {
    ...envConfig,
    cloudEnvId: envConfig.cloudEnvId || defaultEnvId
  }
}

module.exports = {
  ENVIRONMENTS,
  getRuntimeEnvVersion,
  resolveEnvConfig
}
