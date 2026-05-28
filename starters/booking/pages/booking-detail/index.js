Page({
  data: {
    booking: null,
    loading: true,
    date: '',
    time: ''
  },

  onLoad: function (options) {
    if (options.id) {
      this.loadBooking(options.id)
    } else if (options.date && options.time) {
      this.setData({
        date: options.date,
        time: options.time,
        loading: false,
        booking: {
          date: options.date,
          time: options.time,
          status: 'new'
        }
      })
    }
  },

  onShow: function () {
    // Refresh booking details
  },

  loadBooking: function (id) {
    var that = this
    wx.request({
      url: '/api/bookings/' + id,
      success: function (res) {
        that.setData({ booking: res.data, loading: false })
      },
      fail: function () {
        that.setData({ loading: false })
        wx.showToast({ title: 'Failed to load booking', icon: 'none' })
      }
    })
  },

  handleConfirmBooking: function () {
    var that = this
    wx.request({
      url: '/api/bookings',
      method: 'POST',
      data: {
        date: that.data.booking.date,
        time: that.data.booking.time
      },
      success: function (res) {
        wx.showToast({ title: 'Booking confirmed', icon: 'success' })
        wx.redirectTo({ url: '/pages/booking-list/index' })
      },
      fail: function () {
        wx.showToast({ title: 'Booking failed', icon: 'none' })
      }
    })
  },

  handleCancelBooking: function () {
    var that = this
    wx.showModal({
      title: 'Cancel Booking',
      content: 'Are you sure you want to cancel?',
      success: function (res) {
        if (res.confirm) {
          wx.request({
            url: '/api/bookings/' + that.data.booking.id + '/cancel',
            method: 'POST',
            success: function () {
              wx.showToast({ title: 'Booking cancelled', icon: 'success' })
              wx.navigateBack()
            }
          })
        }
      }
    })
  }
})
