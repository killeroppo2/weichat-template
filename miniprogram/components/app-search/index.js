Component({
  properties: {
    value: {
      type: String,
      value: ''
    },
    placeholder: {
      type: String,
      value: '请输入关键词'
    }
  },

  methods: {
    handleInput(event) {
      this.triggerEvent('change', {
        value: event.detail.value
      })
    },

    handleConfirm(event) {
      this.triggerEvent('search', {
        value: event.detail.value
      })
    },

    handleClear() {
      this.triggerEvent('clear')
    }
  }
})
