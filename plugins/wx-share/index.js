/**
 * @file WeChat share plugin - provides share card configuration and auto-setup.
 * Hooks into onNavigate to auto-enable share for navigated pages.
 */

const wxSharePlugin = {
  name: 'wx-share',

  install: function (context, options) {
    var shareConfig = {
      title: (options && options.title) || '',
      path: (options && options.path) || '',
      imageUrl: (options && options.imageUrl) || ''
    }

    context.hook('onNavigate', function (route) {
      return { route: route, shareEnabled: true }
    })

    wxSharePlugin.setShareInfo = function (config) {
      Object.assign(shareConfig, config || {})
    }

    wxSharePlugin.getShareInfo = function () {
      return Object.assign({}, shareConfig)
    }

    wxSharePlugin.getShareCard = function (overrides) {
      return Object.assign({}, shareConfig, overrides || {})
    }
  }
}

module.exports = { wxSharePlugin }
