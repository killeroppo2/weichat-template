Component({
  properties: {
    message: {
      type: String,
      value: ''
    },
    type: {
      type: String,
      value: 'info'
    },
    duration: {
      type: Number,
      value: 2000
    },
    visible: {
      type: Boolean,
      value: false
    }
  },

  data: {
    timer: null
  },

  observers: {
    visible: function (visible) {
      if (visible) {
        this._startTimer()
      }
    }
  },

  lifetimes: {
    detached() {
      if (this.data.timer) {
        clearTimeout(this.data.timer)
      }
    }
  },

  methods: {
    show() {
      this.setData({ visible: true })
      this._startTimer()
    },

    hide() {
      if (this.data.timer) {
        clearTimeout(this.data.timer)
      }
      this.setData({ visible: false, timer: null })
    },

    _startTimer() {
      var self = this
      if (self.data.timer) {
        clearTimeout(self.data.timer)
      }
      var timer = setTimeout(function () {
        self.hide()
      }, self.data.duration)
      self.setData({ timer: timer })
    }
  }
})
