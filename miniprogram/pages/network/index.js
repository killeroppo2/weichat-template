Page({
  data: {
    title: '网络异常',
    desc: '请检查网络连接后重试。'
  },

  handleRetry() {
    wx.navigateBack({
      delta: 1,
      fail() {
        wx.reLaunch({
          url: '/pages/dashboard/index'
        })
      }
    })
  }
})
