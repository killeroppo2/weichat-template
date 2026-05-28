const { SECURITY } = require('../../miniprogram/constants/security')

describe('constants/security', () => {
  it('should export SECURITY object', () => {
    expect(SECURITY).toBeDefined()
    expect(typeof SECURITY).toBe('object')
  })

  it('should have MAX_LOGIN_ATTEMPTS', () => {
    expect(SECURITY.MAX_LOGIN_ATTEMPTS).toBe(5)
  })

  it('should have RATE_LIMIT_WINDOW', () => {
    expect(SECURITY.RATE_LIMIT_WINDOW).toBe(60000)
  })

  it('should have SENSITIVE_FIELDS array', () => {
    expect(Array.isArray(SECURITY.SENSITIVE_FIELDS)).toBe(true)
    expect(SECURITY.SENSITIVE_FIELDS).toContain('password')
    expect(SECURITY.SENSITIVE_FIELDS).toContain('token')
  })

  it('should have DANGEROUS_PROTOCOLS', () => {
    expect(SECURITY.DANGEROUS_PROTOCOLS).toContain('javascript:')
    expect(SECURITY.DANGEROUS_PROTOCOLS).toContain('data:')
  })

  it('should have ALLOWED_PROTOCOLS', () => {
    expect(SECURITY.ALLOWED_PROTOCOLS).toContain('https:')
    expect(SECURITY.ALLOWED_PROTOCOLS).toContain('http:')
  })

  it('should have HTML_ENTITIES map', () => {
    expect(SECURITY.HTML_ENTITIES['<']).toBe('&lt;')
    expect(SECURITY.HTML_ENTITIES['>']).toBe('&gt;')
    expect(SECURITY.HTML_ENTITIES['&']).toBe('&amp;')
  })
})
