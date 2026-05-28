/**
 * Security utilities for XSS prevention, data masking, and rate limiting.
 * @module utils/security
 */

var ENTITY_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;'
}

var REVERSE_ENTITY_MAP = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'"
}

/**
 * Escape HTML entities in a string for XSS prevention.
 * @param {string} str - Input string
 * @returns {string} Escaped string
 */
function escapeHtml(str) {
  if (typeof str !== 'string') {
    return ''
  }
  return str.replace(/[&<>"']/g, function (char) {
    return ENTITY_MAP[char]
  })
}

/**
 * Reverse HTML entity escaping.
 * @param {string} str - Escaped string
 * @returns {string} Unescaped string
 */
function unescapeHtml(str) {
  if (typeof str !== 'string') {
    return ''
  }
  return str.replace(/&amp;|&lt;|&gt;|&quot;|&#x27;/g, function (entity) {
    return REVERSE_ENTITY_MAP[entity]
  })
}

/**
 * Mask a phone number for display. e.g., 13812341234 -> 138****1234
 * @param {string} phone - Phone number
 * @returns {string} Masked phone
 */
function maskPhone(phone) {
  if (typeof phone !== 'string' || phone.length < 7) {
    return phone || ''
  }
  return phone.slice(0, 3) + '****' + phone.slice(-4)
}

/**
 * Mask an email address for display. e.g., test@gmail.com -> t***@gmail.com
 * @param {string} email - Email address
 * @returns {string} Masked email
 */
function maskEmail(email) {
  if (typeof email !== 'string') {
    return ''
  }
  var atIndex = email.indexOf('@')
  if (atIndex <= 0) {
    return email
  }
  var local = email.slice(0, atIndex)
  var domain = email.slice(atIndex)
  if (local.length <= 1) {
    return local + '***' + domain
  }
  return local.charAt(0) + '***' + domain
}

/**
 * Mask an ID card number for display. e.g., 310101199001011234 -> 310***********1234
 * @param {string} id - ID card number
 * @returns {string} Masked ID
 */
function maskIdCard(id) {
  if (typeof id !== 'string' || id.length < 8) {
    return id || ''
  }
  var prefix = id.slice(0, 3)
  var suffix = id.slice(-4)
  var masked = ''
  for (var i = 0; i < id.length - 7; i++) {
    masked += '*'
  }
  return prefix + masked + suffix
}

/**
 * Sanitize user-generated content for display by stripping known dangerous patterns.
 *
 * IMPORTANT: This is defense-in-depth for display only, NOT a security boundary.
 * It uses regex-based stripping which cannot catch all possible XSS vectors
 * (e.g., encoded entities, deeply nested tags). In a miniprogram context, the
 * rich-text component provides the actual security layer. Use this as a pre-filter
 * to reduce obviously dangerous content before rendering.
 *
 * @param {string} str - Input string
 * @returns {string} Sanitized string with known dangerous patterns removed
 */
function sanitizeForDisplay(str) {
  if (typeof str !== 'string') {
    return ''
  }
  // Remove script tags and their content
  var result = str.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  // Remove event handlers (on* attributes) - quoted values
  result = result.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '')
  // Remove event handlers (on* attributes) - unquoted values
  result = result.replace(/\s*on\w+\s*=\s*[^\s>]+/gi, '')
  // Remove javascript: protocol
  result = result.replace(/javascript\s*:/gi, '')
  return result
}

/**
 * @deprecated Use sanitizeForDisplay instead. This alias exists for backward compatibility.
 */
var sanitizeInput = sanitizeForDisplay

/**
 * Validate a URL, rejecting dangerous protocols.
 * @param {string} url - URL to validate
 * @returns {boolean} Whether the URL is safe
 */
function isValidUrl(url) {
  if (typeof url !== 'string' || !url.trim()) {
    return false
  }
  var trimmed = url.trim().toLowerCase()
  // Reject dangerous protocols
  if (trimmed.indexOf('javascript:') === 0) {
    return false
  }
  if (trimmed.indexOf('data:') === 0) {
    return false
  }
  if (trimmed.indexOf('vbscript:') === 0) {
    return false
  }
  // Must start with http://, https://, or be a relative URL
  if (/^https?:\/\//i.test(url)) {
    return true
  }
  // Relative URLs (starting with / or without protocol)
  if (/^\/[^/]/.test(url) || /^\.\//.test(url) || /^[a-zA-Z0-9]/.test(url)) {
    return true
  }
  return false
}

/**
 * Create a rate limiter for protecting sensitive operations.
 * @param {Object} [options]
 * @param {number} [options.maxAttempts=5] - Max attempts within the window
 * @param {number} [options.windowMs=60000] - Time window in milliseconds
 * @returns {{ attempt: function, reset: function, isBlocked: function }}
 */
function createRateLimiter(options) {
  var opts = options || {}
  var maxAttempts = opts.maxAttempts || 5
  var windowMs = opts.windowMs || 60000
  var attempts = {}

  function cleanExpired(key) {
    if (!attempts[key]) {
      return
    }
    var now = Date.now()
    attempts[key] = attempts[key].filter(function (ts) {
      return now - ts < windowMs
    })
    if (attempts[key].length === 0) {
      delete attempts[key]
    }
  }

  /**
   * Record an attempt for a key.
   * @param {string} key - Identifier (e.g., user ID, IP)
   * @returns {boolean} Whether the attempt is allowed (not blocked)
   */
  function attempt(key) {
    cleanExpired(key)
    if (!attempts[key]) {
      attempts[key] = []
    }
    if (attempts[key].length >= maxAttempts) {
      return false
    }
    attempts[key].push(Date.now())
    return true
  }

  /**
   * Reset attempts for a key.
   * @param {string} key - Identifier
   */
  function reset(key) {
    delete attempts[key]
  }

  /**
   * Check if a key is currently blocked.
   * @param {string} key - Identifier
   * @returns {boolean} Whether the key is blocked
   */
  function isBlocked(key) {
    cleanExpired(key)
    if (!attempts[key]) {
      return false
    }
    return attempts[key].length >= maxAttempts
  }

  return {
    attempt: attempt,
    reset: reset,
    isBlocked: isBlocked
  }
}

module.exports = {
  escapeHtml: escapeHtml,
  unescapeHtml: unescapeHtml,
  maskPhone: maskPhone,
  maskEmail: maskEmail,
  maskIdCard: maskIdCard,
  sanitizeForDisplay: sanitizeForDisplay,
  sanitizeInput: sanitizeInput,
  isValidUrl: isValidUrl,
  createRateLimiter: createRateLimiter
}
