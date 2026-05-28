function categorizeError(error) {
  if (!error) return 'runtime'

  var message = (error.message || error.errMsg || '').toLowerCase()

  if (message.indexOf('request:fail') !== -1 || message.indexOf('network') !== -1 || message.indexOf('timeout') !== -1) {
    return 'network'
  }

  if (error.code && error.code !== 0) {
    return 'business'
  }

  if (error instanceof Error) {
    return 'runtime'
  }

  return 'unhandled'
}

function createErrorBoundary() {
  var errors = []
  var handlers = []

  function capture(error, context) {
    var entry = {
      error: error,
      category: categorizeError(error),
      context: context || {},
      timestamp: Date.now(),
      page: getCurrentPage(),
      stack: error && error.stack ? error.stack : ''
    }

    errors.push(entry)
    handlers.forEach(function (handler) {
      try {
        handler(entry)
      } catch (e) {
        // Prevent handler errors from cascading
      }
    })

    return entry
  }

  function getErrors() {
    return errors.slice()
  }

  function flush() {
    var flushed = errors.slice()
    errors = []
    return flushed
  }

  function onError(handler) {
    handlers.push(handler)
    return function remove() {
      var index = handlers.indexOf(handler)
      if (index !== -1) {
        handlers.splice(index, 1)
      }
    }
  }

  function getCurrentPage() {
    try {
      var pages = getCurrentPages()
      if (pages && pages.length > 0) {
        return '/' + pages[pages.length - 1].route
      }
    } catch (e) {
      // ignore
    }
    return ''
  }

  return {
    capture,
    getErrors,
    flush,
    onError
  }
}

module.exports = {
  createErrorBoundary,
  categorizeError
}
