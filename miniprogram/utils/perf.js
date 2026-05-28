/**
 * Module-level singleton state for performance marks and measurements.
 * All callers in the same runtime share this state. Use clearMetrics() to reset
 * between logical sessions or in test teardown to avoid cross-test contamination.
 * @type {Object.<string, number>}
 */
var marks = {}
/** @type {Array.<{name: string, duration: number, timestamp: number, startMark?: string, endMark?: string}>} */
var measurements = []

function mark(name) {
  marks[name] = Date.now()
  return marks[name]
}

function measure(name, startMark, endMark) {
  var start = marks[startMark]
  var end = marks[endMark]

  if (start === undefined || end === undefined) {
    return null
  }

  var entry = {
    name: name,
    startMark: startMark,
    endMark: endMark,
    duration: end - start,
    timestamp: Date.now()
  }

  measurements.push(entry)
  return entry
}

function timeFunction(fn, label) {
  return function () {
    var startTime = Date.now()
    var result = fn.apply(this, arguments)

    if (result && typeof result.then === 'function') {
      return result.then(function (value) {
        var duration = Date.now() - startTime
        measurements.push({
          name: label || fn.name || 'anonymous',
          duration: duration,
          timestamp: startTime
        })
        return value
      })
    }

    var duration = Date.now() - startTime
    measurements.push({
      name: label || fn.name || 'anonymous',
      duration: duration,
      timestamp: startTime
    })
    return result
  }
}

function getMetrics() {
  return measurements.slice()
}

function clearMetrics() {
  marks = {}
  measurements = []
}

module.exports = {
  mark,
  measure,
  timeFunction,
  getMetrics,
  clearMetrics
}
