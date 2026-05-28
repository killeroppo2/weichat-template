Page({
  data: {
    currentYear: 0,
    currentMonth: 0,
    days: [],
    selectedDate: '',
    availableDates: []
  },

  onLoad: function () {
    var now = new Date()
    this.setData({
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth() + 1
    })
    this.generateCalendar()
    this.loadAvailableDates()
  },

  onShow: function () {
    this.loadAvailableDates()
  },

  generateCalendar: function () {
    var year = this.data.currentYear
    var month = this.data.currentMonth
    var firstDay = new Date(year, month - 1, 1).getDay()
    var daysInMonth = new Date(year, month, 0).getDate()
    var days = []

    for (var i = 0; i < firstDay; i++) {
      days.push({ day: '', disabled: true })
    }
    for (var d = 1; d <= daysInMonth; d++) {
      var dateStr = year + '-' + String(month).padStart(2, '0') + '-' + String(d).padStart(2, '0')
      days.push({
        day: d,
        date: dateStr,
        disabled: false,
        available: this.data.availableDates.indexOf(dateStr) !== -1
      })
    }
    this.setData({ days: days })
  },

  loadAvailableDates: function () {
    var that = this
    var year = that.data.currentYear
    var month = that.data.currentMonth
    wx.request({
      url: '/api/schedule/available-dates',
      data: { year: year, month: month },
      success: function (res) {
        that.setData({ availableDates: res.data.dates || [] })
        that.generateCalendar()
      }
    })
  },

  handlePrevMonth: function () {
    var month = this.data.currentMonth - 1
    var year = this.data.currentYear
    if (month < 1) {
      month = 12
      year -= 1
    }
    this.setData({ currentMonth: month, currentYear: year })
    this.generateCalendar()
    this.loadAvailableDates()
  },

  handleNextMonth: function () {
    var month = this.data.currentMonth + 1
    var year = this.data.currentYear
    if (month > 12) {
      month = 1
      year += 1
    }
    this.setData({ currentMonth: month, currentYear: year })
    this.generateCalendar()
    this.loadAvailableDates()
  },

  handleDateTap: function (e) {
    var date = e.currentTarget.dataset.date
    if (!date) {
      return
    }
    this.setData({ selectedDate: date })
    wx.navigateTo({ url: '/pages/time-slots/index?date=' + date })
  }
})
