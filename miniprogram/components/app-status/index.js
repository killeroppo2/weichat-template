Component({
  properties: {
    loading: {
      type: Boolean,
      value: false
    },
    errorMessage: {
      type: String,
      value: ''
    },
    emptyMessage: {
      type: String,
      value: ''
    },
    loadingText: {
      type: String,
      value: '加载中...'
    }
  }
})
