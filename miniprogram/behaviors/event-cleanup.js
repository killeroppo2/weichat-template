/**
 * Behavior that auto-unsubscribes event handlers on detached/unload.
 * @module behaviors/event-cleanup
 */

var { createEventBus } = require('../utils/event-bus')

module.exports = Behavior({
  data: {},

  lifetimes: {
    attached: function () {
      this._eventBindings = []
    },
    detached: function () {
      this.unbindAll()
    }
  },

  pageLifetimes: {
    hide: function () {
      // Optionally unbind on page hide
    }
  },

  methods: {
    bindEvent: function (bus, eventName, handler) {
      if (!this._eventBindings) {
        this._eventBindings = []
      }
      bus.on(eventName, handler)
      this._eventBindings.push({ bus: bus, event: eventName, handler: handler })
    },

    unbindAll: function () {
      if (!this._eventBindings) return
      this._eventBindings.forEach(function (binding) {
        binding.bus.off(binding.event, binding.handler)
      })
      this._eventBindings = []
    }
  }
})
