/**
 * Create an interceptor manager for request/response pipeline.
 * @returns {{use: function(Function, Function): number, eject: function(number): void, forEach: function(Function): void}}
 */
function createInterceptorManager() {
  const handlers = []
  let nextId = 0

  function use(fulfilled, rejected) {
    const id = nextId++
    handlers.push({ id, fulfilled, rejected })
    return id
  }

  function eject(id) {
    const index = handlers.findIndex(function (h) { return h.id === id })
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
    use,
    eject,
    forEach
  }
}

module.exports = {
  createInterceptorManager
}
