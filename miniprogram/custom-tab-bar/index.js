const { ROUTES } = require('../constants/routes')
const { switchTab } = require('../utils/router')

Component({
  data: {
    selected: ROUTES.DASHBOARD,
    tabs: [
      {
        key: 'dashboard',
        text: '工作台',
        pagePath: ROUTES.DASHBOARD
      },
      {
        key: 'profile',
        text: '我的',
        pagePath: ROUTES.PROFILE
      }
    ]
  },

  methods: {
    async onTabChange(event) {
      const { path } = event.currentTarget.dataset

      if (!path || path === this.data.selected) {
        return
      }

      this.setData({
        selected: path
      })

      await switchTab(path)
    },

    setSelected(path) {
      this.setData({
        selected: path
      })
    }
  }
})
