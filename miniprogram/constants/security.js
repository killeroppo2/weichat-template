/**
 * Security-related constants.
 * @module constants/security
 */

var SECURITY = {
  MAX_LOGIN_ATTEMPTS: 5,
  RATE_LIMIT_WINDOW: 60000,
  SENSITIVE_FIELDS: ['password', 'token', 'secret', 'openid', 'session_key'],
  DANGEROUS_PROTOCOLS: ['javascript:', 'data:', 'vbscript:'],
  ALLOWED_PROTOCOLS: ['https:', 'http:', 'wxfile:', 'cloud:'],
  HTML_ENTITIES: {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;'
  },
  SCRIPT_PATTERN: /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  EVENT_HANDLER_PATTERN: /\s*on\w+\s*=\s*["'][^"']*["']/gi,
  JAVASCRIPT_PROTOCOL_PATTERN: /javascript\s*:/gi
}

module.exports = {
  SECURITY
}
