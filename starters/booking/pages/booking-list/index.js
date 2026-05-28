Page({
  data: {
    bookings: [],
    loading: true,
    activeTab: 'upcoming'
  },

  onLoad: function () {
    this.loadBookings()
  },

  onShow: function () {
    this.loadBookings()
  },

  loadBookings: function () {
    var that = this
    that.setData({ loading: true })
    wx.request({
      url: '/api/bookings',
      data: { status: that.data.activeTab },
      success: function (res) {
        that.setData({
          bookings: res.data.list || [],
          loading: false
        })
      },
      fail: function () {
        that.setData({ loading: false })
        wx.showToast({ title: 'Failed to load bookings', icon: 'none' })
      }
    })
  },

  handleTabChange: function (e) {
    this.setData({ activeTab: e.detail.value })
    this.loadBookings()
  },

  handleBookingTap: function (e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/booking-detail/index?id=' + id })
  },

  handleNewBooking: function () {
    wx.navigateTo({ url: '/pages/calendar/index' })
  },

  onPullDownRefresh: function () {
    var that = this
    that.loadBookings()
    wx.stopPullDownRefresh()
  }
})
