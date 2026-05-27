module.exports = Behavior({
  data: {
    list: [],
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0,
      finished: false
    },
    refreshing: false
  },

  methods: {
    resetListState() {
      this.setData({
        list: [],
        pagination: {
          page: 1,
          pageSize: 10,
          total: 0,
          finished: false
        }
      })
    },

    appendList(items = [], total = 0) {
      const currentList = this.data.list || []
      const pagination = this.data.pagination || {}
      const nextList = currentList.concat(items)
      const page = pagination.page || 1
      const pageSize = pagination.pageSize || 10
      const finished = items.length < pageSize || nextList.length >= total

      this.setData({
        list: nextList,
        pagination: {
          ...pagination,
          total,
          page: page + 1,
          finished
        }
      })
    },

    setRefreshing(refreshing = true) {
      this.setData({
        refreshing
      })
    }
  }
})
