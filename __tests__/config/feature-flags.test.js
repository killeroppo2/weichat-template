const { createFeatureFlagManager } = require('../../miniprogram/config/feature-flags')

describe('config/feature-flags', () => {
  let flags

  beforeEach(() => {
    flags = createFeatureFlagManager({
      featureA: true,
      featureB: false,
      featureC: 'variant-1'
    })
  })

  describe('isEnabled', () => {
    it('should return true for enabled flags', () => {
      expect(flags.isEnabled('featureA')).toBe(true)
    })

    it('should return false for disabled flags', () => {
      expect(flags.isEnabled('featureB')).toBe(false)
    })

    it('should return false for unknown flags', () => {
      expect(flags.isEnabled('unknownFlag')).toBe(false)
    })

    it('should treat truthy non-boolean values as enabled', () => {
      expect(flags.isEnabled('featureC')).toBe(true)
    })
  })

  describe('getAllFlags', () => {
    it('should return all flags with their enabled state', () => {
      const all = flags.getAllFlags()
      expect(all).toEqual({
        featureA: true,
        featureB: false,
        featureC: true
      })
    })

    it('should include overrides', () => {
      flags.setOverride('newFlag', true)
      const all = flags.getAllFlags()
      expect(all.newFlag).toBe(true)
    })
  })

  describe('setOverride', () => {
    it('should override a default flag', () => {
      flags.setOverride('featureA', false)
      expect(flags.isEnabled('featureA')).toBe(false)
    })

    it('should allow setting flags not in defaults', () => {
      flags.setOverride('newFlag', true)
      expect(flags.isEnabled('newFlag')).toBe(true)
    })

    it('override should take precedence over defaults', () => {
      flags.setOverride('featureB', true)
      expect(flags.isEnabled('featureB')).toBe(true)
    })
  })

  describe('clearOverrides', () => {
    it('should remove all overrides', () => {
      flags.setOverride('featureA', false)
      flags.setOverride('featureB', true)
      flags.clearOverrides()

      expect(flags.isEnabled('featureA')).toBe(true)
      expect(flags.isEnabled('featureB')).toBe(false)
    })
  })

  describe('removeOverride', () => {
    it('should remove a specific override', () => {
      flags.setOverride('featureA', false)
      flags.removeOverride('featureA')

      expect(flags.isEnabled('featureA')).toBe(true)
    })

    it('should not affect other overrides', () => {
      flags.setOverride('featureA', false)
      flags.setOverride('featureB', true)
      flags.removeOverride('featureA')

      expect(flags.isEnabled('featureB')).toBe(true)
    })
  })

  describe('setDefaults', () => {
    it('should merge new defaults into existing ones', () => {
      flags.setDefaults({ featureD: true })
      expect(flags.isEnabled('featureD')).toBe(true)
      expect(flags.isEnabled('featureA')).toBe(true)
    })

    it('should allow overriding existing defaults', () => {
      flags.setDefaults({ featureA: false })
      expect(flags.isEnabled('featureA')).toBe(false)
    })
  })

  describe('getVariant', () => {
    it('should return a group number for a user', () => {
      const group = flags.getVariant('experiment1', 'user123')
      expect(typeof group).toBe('number')
      expect(group).toBeGreaterThanOrEqual(0)
    })

    it('should be deterministic for the same user and flag', () => {
      const g1 = flags.getVariant('experiment1', 'user123')
      const g2 = flags.getVariant('experiment1', 'user123')
      expect(g1).toBe(g2)
    })

    it('should return different groups for different users', () => {
      // With enough users, we should get different groups
      const groups = new Set()
      for (let i = 0; i < 100; i++) {
        groups.add(flags.getVariant('exp', 'user' + i, 4))
      }
      // Should have more than 1 group represented
      expect(groups.size).toBeGreaterThan(1)
    })

    it('should respect numGroups parameter', () => {
      const group = flags.getVariant('test', 'user1', 3)
      expect(group).toBeLessThan(3)
      expect(group).toBeGreaterThanOrEqual(0)
    })

    it('should default to 2 groups', () => {
      const group = flags.getVariant('test', 'user1')
      expect(group).toBeLessThan(2)
      expect(group).toBeGreaterThanOrEqual(0)
    })

    it('should return 0 if no userId provided', () => {
      expect(flags.getVariant('test', null)).toBe(0)
      expect(flags.getVariant('test', '')).toBe(0)
      expect(flags.getVariant('test', undefined)).toBe(0)
    })
  })

  describe('constructor', () => {
    it('should work with empty defaults', () => {
      const emptyFlags = createFeatureFlagManager()
      expect(emptyFlags.getAllFlags()).toEqual({})
      expect(emptyFlags.isEnabled('anything')).toBe(false)
    })

    it('should work with null defaults', () => {
      const nullFlags = createFeatureFlagManager(null)
      expect(nullFlags.getAllFlags()).toEqual({})
    })
  })
})
