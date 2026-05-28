/**
 * Schema-based data validation utility.
 * @module utils/validator
 */

function validateRule(rule, value, field) {
  switch (rule.type) {
    case 'required':
      if (value === undefined || value === null || value === '') {
        return { field, rule: rule.type, message: rule.message || field + ' is required' }
      }
      break

    case 'minLength':
      if (value != null && value !== '' && String(value).length < rule.value) {
        return { field, rule: rule.type, message: rule.message || field + ' is too short' }
      }
      break

    case 'maxLength':
      if (value != null && value !== '' && String(value).length > rule.value) {
        return { field, rule: rule.type, message: rule.message || field + ' is too long' }
      }
      break

    case 'pattern':
      if (value != null && value !== '' && !rule.value.test(String(value))) {
        return { field, rule: rule.type, message: rule.message || field + ' format is invalid' }
      }
      break

    case 'min':
      if (value != null && Number(value) < rule.value) {
        return { field, rule: rule.type, message: rule.message || field + ' is below minimum' }
      }
      break

    case 'max':
      if (value != null && Number(value) > rule.value) {
        return { field, rule: rule.type, message: rule.message || field + ' exceeds maximum' }
      }
      break

    case 'enum':
      if (value != null && value !== '' && !rule.values.includes(value)) {
        return { field, rule: rule.type, message: rule.message || field + ' is not a valid option' }
      }
      break

    case 'custom':
      if (rule.validator && !rule.validator(value)) {
        return { field, rule: rule.type, message: rule.message || field + ' is invalid' }
      }
      break

    default:
      break
  }

  return null
}

/**
 * Create a validator from a schema definition.
 * @param {Object} schema - Schema object where keys are field names and values are arrays of rules
 * @returns {{ validate: function, validateField: function }}
 */
function createValidator(schema) {
  function validate(data) {
    var errors = []

    Object.keys(schema).forEach(function (field) {
      var rules = schema[field] || []
      var value = data[field]

      rules.forEach(function (rule) {
        var error = validateRule(rule, value, field)
        if (error) {
          errors.push(error)
        }
      })
    })

    return {
      valid: errors.length === 0,
      errors: errors
    }
  }

  function validateField(field, value) {
    var rules = schema[field]
    if (!rules) {
      return { valid: true, errors: [] }
    }

    var errors = []
    rules.forEach(function (rule) {
      var error = validateRule(rule, value, field)
      if (error) {
        errors.push(error)
      }
    })

    return {
      valid: errors.length === 0,
      errors: errors
    }
  }

  return {
    validate: validate,
    validateField: validateField
  }
}

module.exports = {
  createValidator
}
