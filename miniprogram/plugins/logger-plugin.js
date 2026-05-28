/**
 * @file Example logger plugin demonstrating the plugin pattern.
 * Hooks into onRequest (logs outgoing requests) and onError (logs errors).
 */

const loggerPlugin = {
  name: 'logger',

  install: function (context, options) {
    var prefix = (options && options.prefix) || '[Logger]'
    var logs = []

    context.hook('onRequest', function (requestConfig) {
      var entry = {
        type: 'request',
        timestamp: Date.now(),
        url: requestConfig && requestConfig.url,
        method: requestConfig && requestConfig.method
      }
      logs.push(entry)
      if (typeof console !== 'undefined') {
        console.log(prefix, entry.method, entry.url)
      }
    })

    context.hook('onError', function (error) {
      var entry = {
        type: 'error',
        timestamp: Date.now(),
        message: error && (error.message || String(error))
      }
      logs.push(entry)
      if (typeof console !== 'undefined') {
        console.error(prefix, 'Error:', entry.message)
      }
    })

    loggerPlugin.getLogs = function () {
      return logs.slice()
    }

    loggerPlugin.clearLogs = function () {
      logs.length = 0
    }
  }
}

module.exports = {
  loggerPlugin
}
