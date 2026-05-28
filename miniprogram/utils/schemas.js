/**
 * Example validation schemas.
 * @module utils/schemas
 */

var orderFormSchema = {
  title: [
    { type: 'required', message: 'Title is required' },
    { type: 'maxLength', value: 100, message: 'Title must be 100 characters or less' }
  ],
  amount: [
    { type: 'required', message: 'Amount is required' },
    { type: 'min', value: 0, message: 'Amount must be 0 or greater' }
  ],
  status: [
    { type: 'required', message: 'Status is required' },
    { type: 'enum', values: ['pending', 'processing', 'completed', 'cancelled'], message: 'Invalid status' }
  ]
}

var loginFormSchema = {
  phone: [
    { type: 'required', message: 'Phone number is required' },
    { type: 'pattern', value: /^1[3-9]\d{9}$/, message: 'Invalid phone number format' }
  ],
  code: [
    { type: 'required', message: 'Verification code is required' },
    { type: 'minLength', value: 4, message: 'Code must be at least 4 characters' }
  ]
}

module.exports = {
  orderFormSchema,
  loginFormSchema
}
