Component({
  properties: {
    value: {
      type: Number,
      value: 0
    },
    currency: {
      type: String,
      value: '¥'
    },
    size: {
      type: String,
      value: 'normal'
    }
  },

  data: {
    intPart: '0',
    decPart: '00'
  },

  observers: {
    value: function (val) {
      var parts = (val / 100).toFixed(2).split('.')
      this.setData({
        intPart: parts[0],
        decPart: parts[1]
      })
    }
  },

  methods: {}
})
