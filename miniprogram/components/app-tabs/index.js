Component({
  properties: {
    tabs: {
      type: Array,
      value: []
    },
    activeIndex: {
      type: Number,
      value: 0
    },
    lazy: {
      type: Boolean,
      value: false
    }
  },

  data: {
    renderedTabs: []
  },

  methods: {
    switchTab(e) {
      var index = Number(e.currentTarget.dataset.index)
      this.setData({ activeIndex: index })

      if (this.data.lazy) {
        var renderedTabs = this.data.renderedTabs.slice()
        if (renderedTabs.indexOf(index) === -1) {
          renderedTabs.push(index)
          this.setData({ renderedTabs: renderedTabs })
        }
      }

      this.triggerEvent('change', { index: index })
    }
  }
})
