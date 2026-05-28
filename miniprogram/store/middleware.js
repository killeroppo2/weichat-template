function applyMiddleware() {
  var middlewares = Array.prototype.slice.call(arguments)

  return function (store) {
    var chain = middlewares.map(function (middleware) {
      return middleware(store)
    })

    var originalSetState = store.setState.bind(store)

    var dispatch = chain.reduceRight(function (next, fn) {
      return fn(next)
    }, originalSetState)

    return dispatch
  }
}

function loggerMiddleware(store) {
  return function (next) {
    return function (patch) {
      var prevState = store.getState()
      var result = next(patch)
      var nextState = store.getState()
      if (typeof console !== 'undefined' && console.log) {
        console.log('[store] prev:', prevState, 'patch:', patch, 'next:', nextState)
      }
      return result
    }
  }
}

function persistenceMiddleware(keys) {
  return function (store) {
    return function (next) {
      return function (patch) {
        var result = next(patch)
        var state = store.getState()
        keys.forEach(function (key) {
          if (Object.prototype.hasOwnProperty.call(state, key)) {
            wx.setStorageSync('store_' + key, state[key])
          }
        })
        return result
      }
    }
  }
}

module.exports = {
  applyMiddleware,
  loggerMiddleware,
  persistenceMiddleware
}
