var devtools = require('../../utils/devtools')

Component({
  data: {
    visible: false,
    storeState: {},
    eventHistory: [],
    requestLog: [],
    enabled: false
  },

  lifetimes: {
    attached() {
      this._devtoolsInstance = devtools.createDevTools({})
      this.setData({ enabled: this._devtoolsInstance.isActive() })
    }
  },

  methods: {
    toggle() {
      this.setData({ visible: !this.data.visible })
    },

    refresh() {
      this.setData({
        storeState: this._devtoolsInstance.getStoreSnapshot(),
        eventHistory: this._devtoolsInstance.getEventHistory(),
        requestLog: this._devtoolsInstance.getRequestLog()
      })
    }
  }
})
