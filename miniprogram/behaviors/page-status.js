module.exports = Behavior({
  data: {
    loading: false,
    errorMessage: '',
    emptyMessage: ''
  },

  methods: {
    setPageLoading(loading = true) {
      this.setData({
        loading
      })
    },

    setPageError(errorMessage = '') {
      this.setData({
        errorMessage,
        loading: false
      })
    },

    clearPageError() {
      this.setData({
        errorMessage: ''
      })
    },

    setPageEmpty(emptyMessage = '') {
      this.setData({
        emptyMessage
      })
    },

    clearPageEmpty() {
      this.setData({
        emptyMessage: ''
      })
    }
  }
})
