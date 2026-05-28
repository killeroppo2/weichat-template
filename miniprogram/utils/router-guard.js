function createGuardChain() {
  var beforeGuards = []
  var afterHooks = []

  function beforeEach(guard) {
    beforeGuards.push(guard)
    return function remove() {
      var index = beforeGuards.indexOf(guard)
      if (index !== -1) {
        beforeGuards.splice(index, 1)
      }
    }
  }

  function afterEach(hook) {
    afterHooks.push(hook)
    return function remove() {
      var index = afterHooks.indexOf(hook)
      if (index !== -1) {
        afterHooks.splice(index, 1)
      }
    }
  }

  function runBeforeGuards(to, from) {
    var result = { allowed: true, redirect: null }

    for (var i = 0; i < beforeGuards.length; i++) {
      var guardResult = beforeGuards[i](to, from)

      if (guardResult === false) {
        result.allowed = false
        return result
      }

      if (typeof guardResult === 'string') {
        result.allowed = false
        result.redirect = guardResult
        return result
      }
    }

    return result
  }

  function runAfterHooks(to, from) {
    for (var i = 0; i < afterHooks.length; i++) {
      afterHooks[i](to, from)
    }
  }

  return {
    beforeEach,
    afterEach,
    runBeforeGuards,
    runAfterHooks
  }
}

module.exports = {
  createGuardChain
}
