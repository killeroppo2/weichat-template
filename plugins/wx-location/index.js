/**
 * @file WeChat location plugin - location services skeleton.
 * Hooks into onError for location permission failures.
 * Provides getLocation, watchLocation, stopWatch stubs.
 */

const wxLocationPlugin = {
  name: 'wx-location',

  install: function (context, options) {
    var _options = options || {}
    var watchers = {}
    var watchId = 0

    context.hook('onError', function (error) {
      var message = error && (error.message || String(error))
      if (message && message.indexOf('location') !== -1) {
        return {
          handled: true,
          type: 'location_permission',
          original: error,
          fallback: _options.fallback || null
        }
      }
      return undefined
    })

    wxLocationPlugin.getLocation = function (locationOptions) {
      return {
        latitude: 0,
        longitude: 0,
        accuracy: 0,
        options: locationOptions || {}
      }
    }

    wxLocationPlugin.watchLocation = function (callback) {
      watchId += 1
      watchers[watchId] = callback || null
      return watchId
    }

    wxLocationPlugin.stopWatch = function (id) {
      if (watchers[id]) {
        delete watchers[id]
        return true
      }
      return false
    }
  }
}

module.exports = { wxLocationPlugin }
