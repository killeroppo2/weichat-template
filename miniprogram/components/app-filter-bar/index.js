Component({
  properties: {
    options: {
      type: Array,
      value: []
    },
    value: {
      type: String,
      value: ''
    }
  },

  methods: {
    handleSelect(event) {
      this.triggerEvent('change', {
        value: event.currentTarget.dataset.value
      })
    }
  }
})
