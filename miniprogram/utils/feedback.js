function showSuccess(title = '操作成功') {
  wx.showToast({
    title,
    icon: 'success'
  })
}

function showError(title = '操作失败') {
  wx.showToast({
    title,
    icon: 'none'
  })
}

function showLoading(title = '加载中...') {
  wx.showLoading({
    title,
    mask: true
  })
}

function hideLoading() {
  wx.hideLoading()
}

function confirm(options = {}) {
  const {
    title = '提示',
    content = '确认执行当前操作吗？',
    confirmText = '确认',
    cancelText = '取消'
  } = options

  return new Promise((resolve, reject) => {
    wx.showModal({
      title,
      content,
      confirmText,
      cancelText,
      success(res) {
        resolve(res.confirm)
      },
      fail: reject
    })
  })
}

module.exports = {
  showSuccess,
  showError,
  showLoading,
  hideLoading,
  confirm
}
