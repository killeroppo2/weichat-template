Page({
  data: {
    product: null,
    quantity: 1,
    loading: true
  },

  onLoad: function (options) {
    if (options.id) {
      this.loadProduct(options.id)
    }
  },

  onShow: function () {
    // Refresh cart badge if needed
  },

  loadProduct: function (id) {
    var that = this
    wx.request({
      url: '/api/products/' + id,
      success: function (res) {
        that.setData({ product: res.data, loading: false })
      },
      fail: function () {
        that.setData({ loading: false })
        wx.showToast({ title: 'Failed to load product', icon: 'none' })
      }
    })
  },

  handleQuantityChange: function (e) {
    var value = parseInt(e.detail.value, 10)
    if (value > 0) {
      this.setData({ quantity: value })
    }
  },

  handleAddToCart: function () {
    var that = this
    var item = {
      id: that.data.product.id,
      name: that.data.product.name,
      price: that.data.product.price,
      quantity: that.data.quantity
    }
    wx.request({
      url: '/api/cart/add',
      method: 'POST',
      data: item,
      success: function () {
        wx.showToast({ title: 'Added to cart', icon: 'success' })
      },
      fail: function () {
        wx.showToast({ title: 'Failed to add', icon: 'none' })
      }
    })
  },

  handleBuyNow: function () {
    var that = this
    wx.navigateTo({
      url: '/pages/checkout/index?productId=' + that.data.product.id +
        '&quantity=' + that.data.quantity
    })
  }
})
