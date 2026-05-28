Component({
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    actions: {
      type: Array,
      value: []
    },
    cancelText: {
      type: String,
      value: 'Cancel'
    }
  },

  methods: {
    onSelect(e) {
      var index = Number(e.currentTarget.dataset.index)
      this.triggerEvent('select', {
        index: index,
        action: this.data.actions[index]
      })
    },

    onCancel() {
      this.triggerEvent('cancel')
    }
  }
})
