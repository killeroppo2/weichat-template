Component({
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    title: {
      type: String,
      value: ''
    },
    showClose: {
      type: Boolean,
      value: true
    },
    maskClosable: {
      type: Boolean,
      value: true
    }
  },

  methods: {
    onClose() {
      this.triggerEvent('close')
    },

    onConfirm() {
      this.triggerEvent('confirm')
    },

    onMaskTap() {
      if (this.data.maskClosable) {
        this.triggerEvent('close')
      }
    }
  }
})
