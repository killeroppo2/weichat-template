/**
 * @file Feature flag management with per-environment overrides,
 * runtime overrides, and deterministic A/B testing support.
 */

function simpleHash(str) {
  var hash = 0
  for (var i = 0; i < str.length; i++) {
    var char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash | 0
  }
  return Math.abs(hash)
}

function createFeatureFlagManager(defaults) {
  var flags = Object.assign({}, defaults || {})
  var overrides = {}

  function isEnabled(flag) {
    if (Object.prototype.hasOwnProperty.call(overrides, flag)) {
      return !!overrides[flag]
    }
    if (Object.prototype.hasOwnProperty.call(flags, flag)) {
      return !!flags[flag]
    }
    return false
  }

  function getAllFlags() {
    var result = {}
    Object.keys(flags).forEach(function (key) {
      result[key] = isEnabled(key)
    })
    Object.keys(overrides).forEach(function (key) {
      result[key] = !!overrides[key]
    })
    return result
  }

  function setOverride(flag, value) {
    overrides[flag] = value
  }

  function clearOverrides() {
    overrides = {}
  }

  function removeOverride(flag) {
    delete overrides[flag]
  }

  function setDefaults(newDefaults) {
    Object.assign(flags, newDefaults || {})
  }

  function getVariant(flag, userId, numGroups) {
    var groups = numGroups || 2
    if (!userId) {
      return 0
    }
    var input = flag + ':' + userId
    var hash = simpleHash(input)
    return hash % groups
  }

  return {
    isEnabled,
    getAllFlags,
    setOverride,
    clearOverrides,
    removeOverride,
    setDefaults,
    getVariant
  }
}

module.exports = {
  createFeatureFlagManager
}
