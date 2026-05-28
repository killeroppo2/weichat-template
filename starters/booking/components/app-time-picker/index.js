Component({
  properties: {
    slots: {
      type: Array,
      value: []
    },
    selected: {
      type: String,
      value: ''
    }
  },

  data: {},

  methods: {
    handleSlotTap: function (e) {
      var time = e.currentTarget.dataset.time
      var available = e.currentTarget.dataset.available
      if (available) {
        this.triggerEvent('select', { time: time })
      }
    }
  }
})
