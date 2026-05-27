const authGuard = require('../../behaviors/auth-guard')
const listPage = require('../../behaviors/list-page')
const pageStatus = require('../../behaviors/page-status')

Page({
  behaviors: [pageStatus, authGuard, listPage],

  data: {
    title: '__PAGE_TITLE__'
  },

  onLoad() {
    if (!this.requireAuth()) {
      return
    }
  }
})
