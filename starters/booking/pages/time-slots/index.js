Page({
  data: {
    date: '',
    slots: [],
    selectedSlot: null,
    loading: true
  },

  onLoad: function (options) {
    if (options.date) {
      this.setData({ date: options.date })
      this.loadSlots(options.date)
    }
  },

  onShow: function () {
    // Refresh availability
  },

  loadSlots: function (date) {
    var that = this
    that.setData({ loading: true })
    wx.request({
      url: '/api/schedule/time-slots',
      data: { date: date },
      success: function (res) {
        that.setData({
          slots: res.data.slots || [],
          loading: false
        })
      },
      fail: function () {
        that.setData({ loading: false })
        wx.showToast({ title: 'Failed to load time slots', icon: 'none' })
      }
    })
  },

  handleSlotTap: function (e) {
    var index = e.currentTarget.dataset.index
    var slot = this.data.slots[index]
    if (!slot.available) {
      return
    }
    this.setData({ selectedSlot: slot })
  },

  handleConfirm: function () {
    var that = this
    if (!that.data.selectedSlot) {
      wx.showToast({ title: 'Please select a time', icon: 'none' })
      return
    }
    wx.navigateTo({
      url: '/pages/booking-detail/index?date=' + that.data.date +
        '&time=' + that.data.selectedSlot.time
    })
  }
})
