Component({
  properties: {
    files: {
      type: Array,
      value: []
    }
  },

  methods: {
    handleChoose() {
      wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        success: (res) => {
          const file = res.tempFiles[0]
          this.triggerEvent('change', {
            file
          })
        }
      })
    }
  }
})
