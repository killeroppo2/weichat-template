function defaultShouldRetry() {
  return true
}

/**
 * Retry a function with exponential backoff.
 * @param {function(): Promise<*>} fn - Async function to retry
 * @param {{maxRetries?: number, baseDelay?: number, shouldRetry?: function(Error, number): boolean}} [options] - Retry config
 * @returns {Promise<*>} Result of the function or final rejection
 */
function retry(fn, options = {}) {
  const {
    maxRetries = 3,
    baseDelay = 1000,
    shouldRetry = defaultShouldRetry
  } = options

  let attempt = 0

  function execute() {
    return fn().catch(function (error) {
      attempt++
      if (attempt >= maxRetries || !shouldRetry(error, attempt)) {
        return Promise.reject(error)
      }

      var delay = baseDelay * Math.pow(2, attempt - 1)
      return new Promise(function (resolve) {
        setTimeout(resolve, delay)
      }).then(function () {
        return execute()
      })
    })
  }

  return execute()
}

module.exports = {
  retry
}
