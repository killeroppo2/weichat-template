function pickFields(form = {}, fields = []) {
  return fields.reduce((result, field) => {
    result[field] = form[field]
    return result
  }, {})
}

function trimFormValues(form = {}) {
  const result = {}

  Object.keys(form).forEach((key) => {
    const value = form[key]
    result[key] = typeof value === 'string' ? value.trim() : value
  })

  return result
}

module.exports = {
  pickFields,
  trimFormValues
}
