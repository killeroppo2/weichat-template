Component({
  properties: {
    src: {
      type: String,
      value: ''
    },
    fallback: {
      type: String,
      value: ''
    },
    placeholder: {
      type: String,
      value: ''
    },
    lazy: {
      type: Boolean,
      value: true
    },
    quality: {
      type: Number,
      value: 80
    },
    mode: {
      type: String,
      value: 'aspectFill'
    }
  },

  data: {
    currentSrc: '',
    loaded: false,
    errored: false
  },

  observers: {
    src: function (src) {
      this.setData({
        currentSrc: src,
        loaded: false,
        errored: false
      })
    }
  },

  methods: {
    onLoad() {
      this.setData({ loaded: true })
      this.triggerEvent('load')
    },

    onError() {
      if (this.data.errored) return
      this.setData({
        errored: true,
        currentSrc: this.data.fallback
      })
      this.triggerEvent('error')
    }
  }
})
