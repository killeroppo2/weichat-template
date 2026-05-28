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

  data: {},

  observers: {
    visible: function (visible) {
      if (visible) {
        this._startTimer()
      }
    }
  },

  lifetimes: {
    detached() {
      if (this._timer) {
        clearTimeout(this._timer)
      }
    }
  },

  methods: {
    show() {
      this.setData({ visible: true })
      this._startTimer()
    },

    hide() {
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
      this.setData({ visible: false })
    },

    _startTimer() {
      var self = this
      if (self._timer) {
        clearTimeout(self._timer)
      }
      self._timer = setTimeout(function () {
        self.hide()
      }, self.data.duration)
    }
  }
})
