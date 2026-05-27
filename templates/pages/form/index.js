const authGuard = require('../../behaviors/auth-guard')
const formPage = require('../../behaviors/form-page')
const pageStatus = require('../../behaviors/page-status')

Page({
  behaviors: [pageStatus, authGuard, formPage],

  data: {
    title: '__PAGE_TITLE__',
    form: {},
    formRules: {
      name: [
        {
          required: true,
          message: '请输入名称'
        }
      ]
    }
  },

  onLoad() {
    if (!this.requireAuth()) {
      return
    }
  }
})
