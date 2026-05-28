/**
 * Lazy image loading behavior using IntersectionObserver.
 * @module behaviors/lazy-image
 */

module.exports = Behavior({
  data: {
    imageLoaded: false,
    imageError: false
  },

  lifetimes: {
    attached: function () {
      this._setupObserver()
    },
    detached: function () {
      this._destroyObserver()
    }
  },

  methods: {
    _setupObserver: function () {
      var self = this
      this._observer = wx.createIntersectionObserver(this, {
        thresholds: [0]
      })
      this._observer.relativeToViewport().observe('.lazy-image', function (res) {
        if (res && res.intersectionRatio > 0) {
          self.setData({ imageLoaded: true })
          self._destroyObserver()
        }
      })
    },

    _destroyObserver: function () {
      if (this._observer) {
        this._observer.disconnect()
        this._observer = null
      }
    },

    onImageLoad: function () {
      this.setData({ imageLoaded: true })
    },

    onImageError: function () {
      this.setData({ imageError: true })
    }
  }
})
