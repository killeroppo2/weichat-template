Component({
  properties: {
    title: {
      type: String,
      value: '暂无数据'
    },
    desc: {
      type: String,
      value: '可以调整筛选条件或稍后再试'
    },
    actionText: {
      type: String,
      value: ''
    }
  },

  methods: {
    handleAction() {
      this.triggerEvent('action')
    }
  }
})
