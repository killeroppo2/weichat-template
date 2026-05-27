const authGuard = require('../../behaviors/auth-guard')
const formPage = require('../../behaviors/form-page')
const pageStatus = require('../../behaviors/page-status')
const { getOrderDetail, updateOrder } = require('../../services/modules/order')
const feedback = require('../../utils/feedback')
const { trimFormValues } = require('../../utils/form')
const { navigateBack } = require('../../utils/router')
const { uploadFile } = require('../../utils/upload')

Page({
  behaviors: [pageStatus, authGuard, formPage],

  data: {
    orderId: '',
    form: {
      customerName: '',
      amount: '',
      status: '',
      remark: '',
      attachments: []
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

  onLoad(options = {}) {
    if (!this.requireAuth()) {
      return
    }

    this.setData({
      orderId: options.id || ''
    })
    this.loadDetail()
  },

  async loadDetail() {
    this.setPageLoading(true)

    try {
      const order = await getOrderDetail(this.data.orderId)

      if (!order) {
        this.setPageEmpty('未找到对应订单')
        this.setPageLoading(false)
        return
      }

      this.setData({
        form: {
          customerName: order.customerName,
          amount: order.amount,
          status: order.status,
          remark: order.remark || '',
          attachments: order.attachments || []
        }
      })
      this.setPageLoading(false)
    } catch (error) {
      this.setPageError(error.message || '加载失败')
    }
  },

  handleInput(event) {
    const { field } = event.currentTarget.dataset
    this.setFormValue(field, event.detail.value)
  },

  async handleUploadChange(event) {
    try {
      const uploaded = await uploadFile(event.detail.file)
      this.setData({
        'form.attachments': (this.data.form.attachments || []).concat(uploaded)
      })
      feedback.showSuccess('上传成功')
    } catch (error) {
      feedback.showError(error.message || '上传失败')
    }
  },

  async handleSubmit() {
    if (this.data.submitting || !this.validateForm()) {
      return
    }

    this.setData({
      submitting: true
    })
    this.setPageLoading(true)

    try {
      const payload = trimFormValues(this.data.form)
      await updateOrder(this.data.orderId, payload)
      feedback.showSuccess('订单已更新')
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
      this.setPageError(error.message || '更新失败')
    }
  }
})
