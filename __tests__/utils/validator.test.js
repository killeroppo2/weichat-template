const { createValidator } = require('../../miniprogram/utils/validator')
const { orderFormSchema, loginFormSchema } = require('../../miniprogram/utils/schemas')

describe('validator', () => {
  describe('createValidator', () => {
    it('should return validate and validateField functions', () => {
      const validator = createValidator({})
      expect(validator.validate).toBeInstanceOf(Function)
      expect(validator.validateField).toBeInstanceOf(Function)
    })

    it('should return valid for empty schema', () => {
      const validator = createValidator({})
      const result = validator.validate({ foo: 'bar' })
      expect(result.valid).toBe(true)
      expect(result.errors).toEqual([])
    })
  })

  describe('required rule', () => {
    const validator = createValidator({
      name: [{ type: 'required', message: 'Name is required' }]
    })

    it('should fail for undefined', () => {
      const result = validator.validate({})
      expect(result.valid).toBe(false)
      expect(result.errors[0]).toEqual({
        field: 'name',
        rule: 'required',
        message: 'Name is required'
      })
    })

    it('should fail for null', () => {
      const result = validator.validate({ name: null })
      expect(result.valid).toBe(false)
    })

    it('should fail for empty string', () => {
      const result = validator.validate({ name: '' })
      expect(result.valid).toBe(false)
    })

    it('should pass for non-empty string', () => {
      const result = validator.validate({ name: 'hello' })
      expect(result.valid).toBe(true)
    })

    it('should pass for 0 (number)', () => {
      const result = validator.validate({ name: 0 })
      expect(result.valid).toBe(true)
    })
  })

  describe('minLength rule', () => {
    const validator = createValidator({
      code: [{ type: 'minLength', value: 4, message: 'Too short' }]
    })

    it('should fail if too short', () => {
      const result = validator.validate({ code: 'abc' })
      expect(result.valid).toBe(false)
      expect(result.errors[0].message).toBe('Too short')
    })

    it('should pass if equal to min', () => {
      const result = validator.validate({ code: 'abcd' })
      expect(result.valid).toBe(true)
    })

    it('should pass if longer than min', () => {
      const result = validator.validate({ code: 'abcde' })
      expect(result.valid).toBe(true)
    })

    it('should pass for null value', () => {
      const result = validator.validate({ code: null })
      expect(result.valid).toBe(true)
    })
  })

  describe('maxLength rule', () => {
    const validator = createValidator({
      title: [{ type: 'maxLength', value: 5, message: 'Too long' }]
    })

    it('should fail if too long', () => {
      const result = validator.validate({ title: 'abcdef' })
      expect(result.valid).toBe(false)
      expect(result.errors[0].message).toBe('Too long')
    })

    it('should pass if equal to max', () => {
      const result = validator.validate({ title: 'abcde' })
      expect(result.valid).toBe(true)
    })

    it('should pass for null value', () => {
      const result = validator.validate({ title: null })
      expect(result.valid).toBe(true)
    })
  })

  describe('pattern rule', () => {
    const validator = createValidator({
      email: [{ type: 'pattern', value: /^.+@.+\..+$/, message: 'Invalid email' }]
    })

    it('should fail for non-matching value', () => {
      const result = validator.validate({ email: 'notanemail' })
      expect(result.valid).toBe(false)
      expect(result.errors[0].message).toBe('Invalid email')
    })

    it('should pass for matching value', () => {
      const result = validator.validate({ email: 'test@example.com' })
      expect(result.valid).toBe(true)
    })

    it('should pass for empty string', () => {
      const result = validator.validate({ email: '' })
      expect(result.valid).toBe(true)
    })

    it('should pass for null value', () => {
      const result = validator.validate({ email: null })
      expect(result.valid).toBe(true)
    })
  })

  describe('min rule', () => {
    const validator = createValidator({
      amount: [{ type: 'min', value: 0, message: 'Must be >= 0' }]
    })

    it('should fail if below min', () => {
      const result = validator.validate({ amount: -1 })
      expect(result.valid).toBe(false)
      expect(result.errors[0].message).toBe('Must be >= 0')
    })

    it('should pass for exactly min', () => {
      const result = validator.validate({ amount: 0 })
      expect(result.valid).toBe(true)
    })

    it('should pass for above min', () => {
      const result = validator.validate({ amount: 100 })
      expect(result.valid).toBe(true)
    })
  })

  describe('max rule', () => {
    const validator = createValidator({
      count: [{ type: 'max', value: 10, message: 'Must be <= 10' }]
    })

    it('should fail if above max', () => {
      const result = validator.validate({ count: 11 })
      expect(result.valid).toBe(false)
      expect(result.errors[0].message).toBe('Must be <= 10')
    })

    it('should pass for exactly max', () => {
      const result = validator.validate({ count: 10 })
      expect(result.valid).toBe(true)
    })

    it('should pass for below max', () => {
      const result = validator.validate({ count: 5 })
      expect(result.valid).toBe(true)
    })
  })

  describe('enum rule', () => {
    const validator = createValidator({
      status: [{ type: 'enum', values: ['active', 'inactive'], message: 'Invalid status' }]
    })

    it('should fail for non-enum value', () => {
      const result = validator.validate({ status: 'unknown' })
      expect(result.valid).toBe(false)
      expect(result.errors[0].message).toBe('Invalid status')
    })

    it('should pass for valid enum value', () => {
      const result = validator.validate({ status: 'active' })
      expect(result.valid).toBe(true)
    })

    it('should pass for empty string', () => {
      const result = validator.validate({ status: '' })
      expect(result.valid).toBe(true)
    })

    it('should pass for null', () => {
      const result = validator.validate({ status: null })
      expect(result.valid).toBe(true)
    })
  })

  describe('custom rule', () => {
    const validator = createValidator({
      age: [{ type: 'custom', validator: (v) => v >= 18, message: 'Must be 18+' }]
    })

    it('should fail if custom validator returns false', () => {
      const result = validator.validate({ age: 16 })
      expect(result.valid).toBe(false)
      expect(result.errors[0].message).toBe('Must be 18+')
    })

    it('should pass if custom validator returns true', () => {
      const result = validator.validate({ age: 21 })
      expect(result.valid).toBe(true)
    })
  })

  describe('multiple rules on one field', () => {
    const validator = createValidator({
      password: [
        { type: 'required', message: 'Password required' },
        { type: 'minLength', value: 6, message: 'Min 6 chars' },
        { type: 'maxLength', value: 20, message: 'Max 20 chars' }
      ]
    })

    it('should collect all failing rules', () => {
      const result = validator.validate({ password: '' })
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBe(1) // only required fails (empty string)
    })

    it('should validate all rules for non-empty short password', () => {
      const result = validator.validate({ password: 'ab' })
      expect(result.valid).toBe(false)
      expect(result.errors[0].rule).toBe('minLength')
    })

    it('should pass when all rules satisfied', () => {
      const result = validator.validate({ password: 'secure123' })
      expect(result.valid).toBe(true)
    })
  })

  describe('multiple fields', () => {
    const validator = createValidator({
      name: [{ type: 'required', message: 'Name required' }],
      age: [{ type: 'min', value: 0, message: 'Invalid age' }]
    })

    it('should report errors for all invalid fields', () => {
      const result = validator.validate({ age: -1 })
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBe(2)
    })
  })

  describe('validateField', () => {
    const validator = createValidator({
      name: [{ type: 'required', message: 'Name required' }],
      email: [{ type: 'pattern', value: /^.+@.+$/, message: 'Invalid email' }]
    })

    it('should validate a single field', () => {
      const result = validator.validateField('name', '')
      expect(result.valid).toBe(false)
      expect(result.errors[0].field).toBe('name')
    })

    it('should return valid for unknown field', () => {
      const result = validator.validateField('unknown', 'anything')
      expect(result.valid).toBe(true)
    })

    it('should validate independently of other fields', () => {
      const result = validator.validateField('email', 'test@example.com')
      expect(result.valid).toBe(true)
    })
  })

  describe('default messages', () => {
    const validator = createValidator({
      name: [{ type: 'required' }],
      code: [{ type: 'minLength', value: 4 }]
    })

    it('should use default message if none provided', () => {
      const result = validator.validate({})
      expect(result.errors[0].message).toContain('name')
    })
  })

  describe('example schemas', () => {
    describe('orderFormSchema', () => {
      const validator = createValidator(orderFormSchema)

      it('should fail with empty data', () => {
        const result = validator.validate({})
        expect(result.valid).toBe(false)
        expect(result.errors.length).toBeGreaterThan(0)
      })

      it('should fail with negative amount', () => {
        const result = validator.validate({ title: 'Test', amount: -5, status: 'pending' })
        expect(result.valid).toBe(false)
      })

      it('should fail with invalid status', () => {
        const result = validator.validate({ title: 'Test', amount: 10, status: 'invalid' })
        expect(result.valid).toBe(false)
      })

      it('should pass with valid data', () => {
        const result = validator.validate({ title: 'Order 1', amount: 100, status: 'pending' })
        expect(result.valid).toBe(true)
      })
    })

    describe('loginFormSchema', () => {
      const validator = createValidator(loginFormSchema)

      it('should fail with invalid phone', () => {
        const result = validator.validate({ phone: '12345', code: '1234' })
        expect(result.valid).toBe(false)
      })

      it('should fail with short code', () => {
        const result = validator.validate({ phone: '13800138000', code: '12' })
        expect(result.valid).toBe(false)
      })

      it('should pass with valid data', () => {
        const result = validator.validate({ phone: '13800138000', code: '1234' })
        expect(result.valid).toBe(true)
      })
    })
  })
})
