Page({
  data: {
    products: [],
    loading: false,
    keyword: '',
    category: '',
    page: 1,
    pageSize: 10,
    hasMore: true
  },

  onLoad: function () {
    this.loadProducts()
  },

  onShow: function () {
    this.refreshIfNeeded()
  },

  loadProducts: function () {
    var that = this
    that.setData({ loading: true })
    var params = {
      page: that.data.page,
      pageSize: that.data.pageSize,
      keyword: that.data.keyword,
      category: that.data.category
    }
    wx.request({
      url: '/api/products',
      data: params,
      success: function (res) {
        var list = res.data.list || []
        that.setData({
          products: that.data.products.concat(list),
          hasMore: list.length >= that.data.pageSize,
          loading: false
        })
      },
      fail: function () {
        that.setData({ loading: false })
        wx.showToast({ title: 'Failed to load products', icon: 'none' })
      }
    })
  },

  refreshIfNeeded: function () {
    if (this.data.needsRefresh) {
      this.setData({ products: [], page: 1, needsRefresh: false })
      this.loadProducts()
    }
  },

  handleSearch: function (e) {
    this.setData({
      keyword: e.detail.value,
      products: [],
      page: 1
    })
    this.loadProducts()
  },

  handleCategoryChange: function (e) {
    this.setData({
      category: e.detail.value,
      products: [],
      page: 1
    })
    this.loadProducts()
  },

  handleProductTap: function (e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/product-detail/index?id=' + id })
  },

  onReachBottom: function () {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ page: this.data.page + 1 })
      this.loadProducts()
    }
  }
})
