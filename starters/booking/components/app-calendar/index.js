Component({
  properties: {
    year: {
      type: Number,
      value: 0
    },
    month: {
      type: Number,
      value: 0
    },
    selectedDate: {
      type: String,
      value: ''
    },
    availableDates: {
      type: Array,
      value: []
    }
  },

  data: {
    days: [],
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  },

  observers: {
    'year, month, availableDates': function () {
      this.generateDays()
    }
  },

  methods: {
    generateDays: function () {
      var year = this.data.year
      var month = this.data.month
      if (!year || !month) {
        return
      }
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
          available: this.data.availableDates.indexOf(dateStr) !== -1
        })
      }
      this.setData({ days: days })
    },

    handleDayTap: function (e) {
      var date = e.currentTarget.dataset.date
      if (date) {
        this.triggerEvent('select', { date: date })
      }
    }
  }
})
