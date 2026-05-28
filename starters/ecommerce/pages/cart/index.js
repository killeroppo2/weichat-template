Page({
  data: {
    items: [],
    totalPrice: 0,
    loading: true,
    selectedAll: false
  },

  onLoad: function () {
    this.loadCart()
  },

  onShow: function () {
    this.loadCart()
  },

  loadCart: function () {
    var that = this
    wx.request({
      url: '/api/cart',
      success: function (res) {
        var items = res.data.items || []
        that.setData({ items: items, loading: false })
        that.calculateTotal()
      },
      fail: function () {
        that.setData({ loading: false })
        wx.showToast({ title: 'Failed to load cart', icon: 'none' })
      }
    })
  },

  calculateTotal: function () {
    var total = 0
    var items = this.data.items
    for (var i = 0; i < items.length; i++) {
      if (items[i].selected) {
        total += items[i].price * items[i].quantity
      }
    }
    this.setData({ totalPrice: total })
  },

  handleQuantityChange: function (e) {
    var index = e.currentTarget.dataset.index
    var value = parseInt(e.detail.value, 10)
    if (value > 0) {
      var key = 'items[' + index + '].quantity'
      this.setData({ [key]: value })
      this.calculateTotal()
    }
  },

  handleSelectItem: function (e) {
    var index = e.currentTarget.dataset.index
    var key = 'items[' + index + '].selected'
    this.setData({ [key]: !this.data.items[index].selected })
    this.calculateTotal()
  },

  handleSelectAll: function () {
    var selectAll = !this.data.selectedAll
    var items = this.data.items
    for (var i = 0; i < items.length; i++) {
      items[i].selected = selectAll
    }
    this.setData({ items: items, selectedAll: selectAll })
    this.calculateTotal()
  },

  handleRemoveItem: function (e) {
    var index = e.currentTarget.dataset.index
    var items = this.data.items
    items.splice(index, 1)
    this.setData({ items: items })
    this.calculateTotal()
  },

  handleCheckout: function () {
    var selectedItems = this.data.items.filter(function (item) {
      return item.selected
    })
    if (selectedItems.length === 0) {
      wx.showToast({ title: 'Please select items', icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/checkout/index' })
  }
})
