Page({
  data: {
    items: [],
    address: null,
    totalPrice: 0,
    submitting: false
  },

  onLoad: function (options) {
    this.loadCheckoutData(options)
  },

  onShow: function () {
    this.refreshAddress()
  },

  loadCheckoutData: function (options) {
    var that = this
    var url = options.productId
      ? '/api/checkout/direct?productId=' + options.productId + '&quantity=' + (options.quantity || 1)
      : '/api/checkout/cart'

    wx.request({
      url: url,
      success: function (res) {
        that.setData({
          items: res.data.items || [],
          totalPrice: res.data.totalPrice || 0
        })
      }
    })
  },

  refreshAddress: function () {
    var that = this
    wx.request({
      url: '/api/user/default-address',
      success: function (res) {
        if (res.data) {
          that.setData({ address: res.data })
        }
      }
    })
  },

  handleSelectAddress: function () {
    wx.navigateTo({ url: '/pages/address-list/index?select=true' })
  },

  handleSubmitOrder: function () {
    var that = this
    if (!that.data.address) {
      wx.showToast({ title: 'Please select address', icon: 'none' })
      return
    }
    if (that.data.submitting) {
      return
    }
    that.setData({ submitting: true })
    wx.request({
      url: '/api/orders',
      method: 'POST',
      data: {
        items: that.data.items,
        addressId: that.data.address.id
      },
      success: function (res) {
        that.setData({ submitting: false })
        wx.redirectTo({ url: '/pages/order-result/index?id=' + res.data.id })
      },
      fail: function () {
        that.setData({ submitting: false })
        wx.showToast({ title: 'Order failed', icon: 'none' })
      }
    })
  }
})
