var devtools = require('../../utils/devtools')

var devtoolsInstance = devtools.createDevTools({})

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
      this.setData({ enabled: devtoolsInstance.isActive() })
    }
  },

  methods: {
    toggle() {
      this.setData({ visible: !this.data.visible })
    },

    refresh() {
      this.setData({
        storeState: devtoolsInstance.getStoreSnapshot(),
        eventHistory: devtoolsInstance.getEventHistory(),
        requestLog: devtoolsInstance.getRequestLog()
      })
    }
  }
})
