const DEFAULT_ENV_ID = 'your-cloud-env-id'
const { ENVIRONMENTS, resolveEnvConfig } = require('./env')
const { createFeatureFlagManager } = require('./feature-flags')

let _cachedConfig = null

/**
 * Dynamic feature flag manager for runtime toggles and A/B testing.
 *
 * When to use `config.features` vs `featureFlags`:
 * - `config.features` is a static object resolved at startup. Use it for build-time or
 *   environment-level decisions that do not change during a session (e.g., choosing between
 *   mock and real data sources based on environment).
 * - `featureFlags` (this instance) is a dynamic manager. Use it for runtime toggles that may
 *   change per user, per session, or via remote config, and for A/B testing where you need
 *   deterministic user bucketing.
 */
const featureFlags = createFeatureFlagManager({
  orderDataSource: 'mock',
  uploadProvider: 'mock'
})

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
  getRuntimeConfig,
  featureFlags
}
