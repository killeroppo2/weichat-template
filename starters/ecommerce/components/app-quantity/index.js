Component({
  properties: {
    value: {
      type: Number,
      value: 1
    },
    min: {
      type: Number,
      value: 1
    },
    max: {
      type: Number,
      value: 99
    }
  },

  data: {},

  methods: {
    handleMinus: function () {
      if (this.data.value > this.data.min) {
        var newVal = this.data.value - 1
        this.triggerEvent('change', { value: newVal })
      }
    },

    handlePlus: function () {
      if (this.data.value < this.data.max) {
        var newVal = this.data.value + 1
        this.triggerEvent('change', { value: newVal })
      }
    },

    handleInput: function (e) {
      var val = parseInt(e.detail.value, 10)
      if (isNaN(val) || val < this.data.min) {
        val = this.data.min
      } else if (val > this.data.max) {
        val = this.data.max
      }
      this.triggerEvent('change', { value: val })
    }
  }
})
