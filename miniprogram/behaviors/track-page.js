/**
 * Behavior for automatic page view tracking.
 * Tracks page show (view) and page hide (leave) with duration.
 * @module behaviors/track-page
 */

var track = require('../utils/track')

module.exports = Behavior({
  data: {
    _trackPageName: ''
  },

  pageLifetimes: {
    show: function () {
      var pageName = this.data._trackPageName || this.route || 'unknown'
      track.trackPageView(pageName)
    },
    hide: function () {
      var pageName = this.data._trackPageName || this.route || 'unknown'
      track.trackPageLeave(pageName)
    }
  },

  methods: {
    setTrackPageName: function (name) {
      this.setData({ _trackPageName: name })
    }
  }
})
