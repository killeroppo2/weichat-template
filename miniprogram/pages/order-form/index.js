const authGuard = require('../../behaviors/auth-guard')
const formPage = require('../../behaviors/form-page')
const pageStatus = require('../../behaviors/page-status')
const { createOrder } = require('../../services/modules/order')
const feedback = require('../../utils/feedback')
const { trimFormValues } = require('../../utils/form')
const { navigateBack } = require('../../utils/router')

Page({
  behaviors: [pageStatus, authGuard, formPage],

  data: {
    form: {
      customerName: '',
      amount: '',
      status: '待支付'
    },
    formRules: {
      customerName: [
        {
          required: true,
          message: '请输入客户名称'
        }
      ],
      amount: [
        {
          required: true,
          message: '请输入订单金额'
        }
      ]
    },
    submitting: false
  },

  onLoad() {
    if (!this.requireAuth()) {
      return
    }
  },

  handleInput(event) {
    const { field } = event.currentTarget.dataset
    this.setFormValue(field, event.detail.value)
  },

  async handleSubmit() {
    if (this.data.submitting) {
      return
    }

    if (!this.validateForm()) {
      return
    }

    this.setData({
      submitting: true
    })
    this.setPageLoading(true)

    try {
      const payload = trimFormValues(this.data.form)
      await createOrder(payload)
      feedback.showSuccess('订单已创建')
      this.setPageLoading(false)
      this.setData({
        submitting: false
      })
      setTimeout(() => {
        navigateBack().catch(() => {})
      }, 300)
    } catch (error) {
      this.setData({
        submitting: false
      })
      this.setPageError(error.message || '提交失败')
    }
  }
})
