function defaultShouldRetry() {
  return true
}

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
