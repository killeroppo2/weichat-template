/**
 * Create an interceptor manager for request/response pipeline.
 * @returns {{use: function(Function, Function): number, eject: function(number): void, forEach: function(Function): void}}
 */
function createInterceptorManager() {
  var handlers = []
  var nextId = 0

  function use(fulfilled, rejected) {
    var id = nextId++
    handlers.push({ id: id, fulfilled: fulfilled, rejected: rejected })
    return id
  }

  function eject(id) {
    var index = -1
    for (var i = 0; i < handlers.length; i++) {
      if (handlers[i].id === id) {
        index = i
        break
      }
    }
    if (index !== -1) {
      handlers.splice(index, 1)
    }
  }

  function forEach(fn) {
    handlers.forEach(function (handler) {
      fn(handler)
    })
  }

  return {
    use: use,
    eject: eject,
    forEach: forEach
  }
}

module.exports = {
  createInterceptorManager: createInterceptorManager
}
