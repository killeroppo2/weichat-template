Component({
  properties: {
    loading: {
      type: Boolean,
      value: false
    },
    hasMore: {
      type: Boolean,
      value: true
    },
    threshold: {
      type: Number,
      value: 100
    }
  },

  lifetimes: {
    attached() {
      this._observer = this.createIntersectionObserver()
      this._observer.relativeToViewport({ bottom: this.data.threshold })
        .observe('.load-more-trigger', () => {
          this.onLoadMore()
        })
    },

    detached() {
      if (this._observer) {
        this._observer.disconnect()
      }
    }
  },

  methods: {
    onLoadMore() {
      if (!this.data.loading && this.data.hasMore) {
        this.triggerEvent('loadmore')
      }
    }
  }
})
