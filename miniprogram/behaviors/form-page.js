const feedback = require('../utils/feedback')

module.exports = Behavior({
  data: {
    form: {},
    formRules: {}
  },

  methods: {
    setFormValue(field, value) {
      this.setData({
        [`form.${field}`]: value
      })
    },

    validateForm() {
      const { form = {}, formRules = {} } = this.data

      for (const fieldName of Object.keys(formRules)) {
        const rules = formRules[fieldName] || []
        const value = form[fieldName]

        for (const rule of rules) {
          if (rule.required && (value === undefined || value === null || value === '')) {
            feedback.showError(rule.message || `${fieldName}不能为空`)
            return false
          }
        }
      }

      return true
    }
  }
})
