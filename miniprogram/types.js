/**
 * @file Central type definitions for the WeChat miniprogram template.
 * These JSDoc typedefs can be referenced from other modules.
 */

/**
 * @typedef {Object} RequestOptions
 * @property {string} url - Request URL (relative or absolute)
 * @property {string} [method='GET'] - HTTP method
 * @property {Object} [data={}] - Request body or query params
 * @property {Object} [header={}] - Custom headers
 * @property {number} [timeout] - Request timeout in ms
 * @property {boolean} [withAuth=false] - Whether to attach auth token
 */

/**
 * @typedef {Object} ApiResponse
 * @property {number} code - Response code (0 = success)
 * @property {string} message - Response message
 * @property {*} data - Response payload
 */

/**
 * @typedef {Object} UserSession
 * @property {string} openid - User open ID
 * @property {string} [appid] - App ID
 * @property {string} [unionid] - Union ID
 * @property {number} [fetchedAt] - Timestamp when session was fetched
 * @property {string} [source] - Source of the session (cloud, cache, etc)
 */

/**
 * @typedef {Object} StoreState
 * @property {UserSession|null} userSession - Current user session
 * @property {boolean} appReady - Whether the app is initialized
 */

/**
 * @typedef {function(string, string): boolean|string} RouterGuard
 * A guard function that receives (to, from) route paths.
 * Returns true to allow, false to block, or a string path to redirect.
 */

/**
 * @typedef {Object} InterceptorHook
 * @property {Function} [fulfilled] - Success handler
 * @property {Function} [rejected] - Error handler
 */

/**
 * @typedef {Object} ValidationRule
 * @property {boolean} [required] - Whether the field is required
 * @property {number} [minLength] - Minimum string length
 * @property {number} [maxLength] - Maximum string length
 * @property {RegExp} [pattern] - Regex pattern to match
 * @property {Function} [validator] - Custom validator function
 * @property {string} [message] - Error message when validation fails
 */

/**
 * @typedef {Object} PluginDefinition
 * @property {string} name - Unique plugin name
 * @property {function(Object, Object): void} install - Install function receiving (context, options)
 */

/**
 * @typedef {Object} FeatureFlag
 * @property {string} key - Flag identifier
 * @property {boolean|string} enabled - Whether the flag is enabled or its variant
 * @property {Object} [conditions] - Conditions for flag activation
 */

/**
 * @typedef {Object} PerfMetric
 * @property {string} name - Metric name
 * @property {number} startTime - Start timestamp
 * @property {number} [duration] - Duration in ms (set after end)
 */

module.exports = {}
