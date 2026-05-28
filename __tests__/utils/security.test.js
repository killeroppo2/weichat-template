const {
  escapeHtml,
  unescapeHtml,
  maskPhone,
  maskEmail,
  maskIdCard,
  sanitizeInput,
  sanitizeForDisplay,
  isValidUrl,
  createRateLimiter
} = require('../../miniprogram/utils/security')

describe('utils/security', () => {
  describe('escapeHtml', () => {
    it('should escape & character', () => {
      expect(escapeHtml('a&b')).toBe('a&amp;b')
    })

    it('should escape < character', () => {
      expect(escapeHtml('<div>')).toBe('&lt;div&gt;')
    })

    it('should escape > character', () => {
      expect(escapeHtml('a > b')).toBe('a &gt; b')
    })

    it('should escape double quotes', () => {
      expect(escapeHtml('"hello"')).toBe('&quot;hello&quot;')
    })

    it('should escape single quotes', () => {
      expect(escapeHtml("it's")).toBe("it&#x27;s")
    })

    it('should escape all entities in one string', () => {
      expect(escapeHtml('<a href="x" onclick=\'alert(1)\'>t&t</a>')).toBe(
        '&lt;a href=&quot;x&quot; onclick=&#x27;alert(1)&#x27;&gt;t&amp;t&lt;/a&gt;'
      )
    })

    it('should return empty string for non-string input', () => {
      expect(escapeHtml(null)).toBe('')
      expect(escapeHtml(undefined)).toBe('')
      expect(escapeHtml(123)).toBe('')
    })

    it('should return same string if no entities', () => {
      expect(escapeHtml('hello world')).toBe('hello world')
    })
  })

  describe('unescapeHtml', () => {
    it('should unescape &amp;', () => {
      expect(unescapeHtml('a&amp;b')).toBe('a&b')
    })

    it('should unescape &lt; and &gt;', () => {
      expect(unescapeHtml('&lt;div&gt;')).toBe('<div>')
    })

    it('should unescape &quot;', () => {
      expect(unescapeHtml('&quot;hello&quot;')).toBe('"hello"')
    })

    it('should unescape &#x27;', () => {
      expect(unescapeHtml("it&#x27;s")).toBe("it's")
    })

    it('should be the inverse of escapeHtml', () => {
      var original = '<script>alert("xss")</script>'
      expect(unescapeHtml(escapeHtml(original))).toBe(original)
    })

    it('should return empty string for non-string input', () => {
      expect(unescapeHtml(null)).toBe('')
      expect(unescapeHtml(undefined)).toBe('')
    })
  })

  describe('maskPhone', () => {
    it('should mask middle digits of phone number', () => {
      expect(maskPhone('13812341234')).toBe('138****1234')
    })

    it('should handle shorter phone numbers', () => {
      expect(maskPhone('1381234')).toBe('138****1234'.slice(0, 3) + '****' + '1381234'.slice(-4))
    })

    it('should return empty string for non-string', () => {
      expect(maskPhone(null)).toBe('')
      expect(maskPhone(undefined)).toBe('')
    })

    it('should return original if too short', () => {
      expect(maskPhone('123')).toBe('123')
    })
  })

  describe('maskEmail', () => {
    it('should mask email local part', () => {
      expect(maskEmail('test@gmail.com')).toBe('t***@gmail.com')
    })

    it('should handle single character local part', () => {
      expect(maskEmail('a@test.com')).toBe('a***@test.com')
    })

    it('should handle email without @ sign', () => {
      expect(maskEmail('notanemail')).toBe('notanemail')
    })

    it('should return empty string for non-string', () => {
      expect(maskEmail(null)).toBe('')
      expect(maskEmail(123)).toBe('')
    })

    it('should handle long local part', () => {
      expect(maskEmail('longname@example.org')).toBe('l***@example.org')
    })
  })

  describe('maskIdCard', () => {
    it('should mask middle of ID card number', () => {
      expect(maskIdCard('310101199001011234')).toBe('310***********1234')
    })

    it('should return empty string for non-string', () => {
      expect(maskIdCard(null)).toBe('')
      expect(maskIdCard(undefined)).toBe('')
    })

    it('should return original if too short', () => {
      expect(maskIdCard('1234567')).toBe('1234567')
    })

    it('should handle 15-digit old format', () => {
      expect(maskIdCard('310101900101123')).toBe('310********3123'.slice(0, 3) + '********' + '310101900101123'.slice(-4))
    })
  })

  describe('sanitizeInput', () => {
    it('should strip script tags', () => {
      expect(sanitizeInput('hello<script>alert(1)</script>world')).toBe('helloworld')
    })

    it('should strip event handlers', () => {
      expect(sanitizeInput('<img src="x" onerror="alert(1)">')).toBe('<img src="x">')
    })

    it('should strip javascript: protocol', () => {
      expect(sanitizeInput('<a href="javascript:alert(1)">click</a>')).toBe('<a href="alert(1)">click</a>')
    })

    it('should handle case-insensitive script tags', () => {
      expect(sanitizeInput('<SCRIPT>bad()</SCRIPT>')).toBe('')
    })

    it('should handle case-insensitive javascript: protocol', () => {
      expect(sanitizeInput('JAVASCRIPT:void(0)')).toBe('void(0)')
    })

    it('should return empty string for non-string', () => {
      expect(sanitizeInput(null)).toBe('')
      expect(sanitizeInput(undefined)).toBe('')
    })

    it('should leave safe content unchanged', () => {
      expect(sanitizeInput('Hello, this is safe text!')).toBe('Hello, this is safe text!')
    })

    it('should strip multiple event handlers', () => {
      expect(sanitizeInput('<div onclick="bad()" onmouseover="evil()">ok</div>')).toBe('<div>ok</div>')
    })

    it('should strip unquoted event handlers', () => {
      expect(sanitizeInput('<img onerror=alert(1)>')).toBe('<img>')
      expect(sanitizeInput('<img src=x onerror=alert(1)>')).toBe('<img src=x>')
    })
  })

  describe('sanitizeForDisplay', () => {
    it('should be exported as the primary name', () => {
      expect(typeof sanitizeForDisplay).toBe('function')
    })

    it('should be the same function as sanitizeInput', () => {
      expect(sanitizeForDisplay).toBe(sanitizeInput)
    })

    it('should strip dangerous patterns for display', () => {
      expect(sanitizeForDisplay('<script>evil()</script>safe')).toBe('safe')
      expect(sanitizeForDisplay('<img onerror=alert(1)>')).toBe('<img>')
    })
  })

  describe('isValidUrl', () => {
    it('should accept https URLs', () => {
      expect(isValidUrl('https://example.com')).toBe(true)
    })

    it('should accept http URLs', () => {
      expect(isValidUrl('http://example.com')).toBe(true)
    })

    it('should reject javascript: protocol', () => {
      expect(isValidUrl('javascript:alert(1)')).toBe(false)
    })

    it('should reject data: protocol', () => {
      expect(isValidUrl('data:text/html,<script>alert(1)</script>')).toBe(false)
    })

    it('should reject vbscript: protocol', () => {
      expect(isValidUrl('vbscript:msgbox')).toBe(false)
    })

    it('should reject empty string', () => {
      expect(isValidUrl('')).toBe(false)
    })

    it('should reject non-string', () => {
      expect(isValidUrl(null)).toBe(false)
      expect(isValidUrl(undefined)).toBe(false)
    })

    it('should accept relative URLs starting with /', () => {
      expect(isValidUrl('/pages/index/index')).toBe(true)
    })

    it('should accept relative URLs starting with ./', () => {
      expect(isValidUrl('./image.png')).toBe(true)
    })

    it('should reject case-insensitive dangerous protocols', () => {
      expect(isValidUrl('JAVASCRIPT:alert(1)')).toBe(false)
      expect(isValidUrl('JavaScript:void(0)')).toBe(false)
    })
  })

  describe('createRateLimiter', () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    it('should allow attempts within limit', () => {
      var limiter = createRateLimiter({ maxAttempts: 3, windowMs: 1000 })
      expect(limiter.attempt('user1')).toBe(true)
      expect(limiter.attempt('user1')).toBe(true)
      expect(limiter.attempt('user1')).toBe(true)
    })

    it('should block when limit exceeded', () => {
      var limiter = createRateLimiter({ maxAttempts: 3, windowMs: 1000 })
      limiter.attempt('user1')
      limiter.attempt('user1')
      limiter.attempt('user1')
      expect(limiter.attempt('user1')).toBe(false)
    })

    it('should track different keys independently', () => {
      var limiter = createRateLimiter({ maxAttempts: 2, windowMs: 1000 })
      limiter.attempt('user1')
      limiter.attempt('user1')
      expect(limiter.attempt('user1')).toBe(false)
      expect(limiter.attempt('user2')).toBe(true)
    })

    it('should reset after time window expires', () => {
      var limiter = createRateLimiter({ maxAttempts: 2, windowMs: 1000 })
      limiter.attempt('user1')
      limiter.attempt('user1')
      expect(limiter.isBlocked('user1')).toBe(true)

      jest.advanceTimersByTime(1001)
      expect(limiter.isBlocked('user1')).toBe(false)
      expect(limiter.attempt('user1')).toBe(true)
    })

    it('should allow manual reset', () => {
      var limiter = createRateLimiter({ maxAttempts: 2, windowMs: 1000 })
      limiter.attempt('user1')
      limiter.attempt('user1')
      expect(limiter.isBlocked('user1')).toBe(true)

      limiter.reset('user1')
      expect(limiter.isBlocked('user1')).toBe(false)
      expect(limiter.attempt('user1')).toBe(true)
    })

    it('should use default options', () => {
      var limiter = createRateLimiter()
      for (var i = 0; i < 5; i++) {
        expect(limiter.attempt('key')).toBe(true)
      }
      expect(limiter.attempt('key')).toBe(false)
    })

    it('isBlocked returns false for unknown key', () => {
      var limiter = createRateLimiter()
      expect(limiter.isBlocked('unknown')).toBe(false)
    })
  })
})
