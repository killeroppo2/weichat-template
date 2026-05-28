function createComputed(store, computedDefs) {
  var cache = {}
  var computed = {}

  function recompute() {
    var state = store.getState()
    var keys = Object.keys(computedDefs)
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i]
      cache[key] = computedDefs[key](state)
    }
  }

  recompute()
  store.subscribe(function () {
    recompute()
  })

  Object.keys(computedDefs).forEach(function (key) {
    Object.defineProperty(computed, key, {
      enumerable: true,
      get: function () {
        return cache[key]
      }
    })
  })

  computed.get = function (key) {
    return cache[key]
  }

  return computed
}

module.exports = {
  createComputed
}
