/**
 * Theme manager for runtime light/dark mode switching.
 * @module config/theme
 */

var THEME_STORAGE_KEY = '_app_theme'
var THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system'
}

/**
 * Create a theme manager.
 * @returns {{ getTheme: function, setTheme: function, onThemeChange: function, detectSystemTheme: function, getResolvedTheme: function }}
 */
function createThemeManager() {
  var currentTheme = THEMES.LIGHT
  var callbacks = []

  // Restore from storage
  try {
    var stored = wx.getStorageSync(THEME_STORAGE_KEY)
    if (stored && (stored === THEMES.LIGHT || stored === THEMES.DARK || stored === THEMES.SYSTEM)) {
      currentTheme = stored
    }
  } catch (e) {
    // Default to light
  }

  function detectSystemTheme() {
    try {
      var info = wx.getSystemInfoSync()
      return info.theme === 'dark' ? THEMES.DARK : THEMES.LIGHT
    } catch (e) {
      return THEMES.LIGHT
    }
  }

  function getResolvedTheme() {
    if (currentTheme === THEMES.SYSTEM) {
      return detectSystemTheme()
    }
    return currentTheme
  }

  function getTheme() {
    return currentTheme
  }

  function setTheme(theme) {
    if (theme !== THEMES.LIGHT && theme !== THEMES.DARK && theme !== THEMES.SYSTEM) {
      return
    }

    var previousResolved = getResolvedTheme()
    currentTheme = theme

    try {
      wx.setStorageSync(THEME_STORAGE_KEY, theme)
    } catch (e) {
      // Ignore storage errors
    }

    var newResolved = getResolvedTheme()
    if (previousResolved !== newResolved) {
      callbacks.forEach(function (cb) {
        try {
          cb({ theme: newResolved, preference: currentTheme })
        } catch (e) {
          // Swallow callback errors
        }
      })
    }
  }

  function onThemeChange(callback) {
    if (typeof callback === 'function') {
      callbacks.push(callback)
    }
  }

  function offThemeChange(callback) {
    var index = callbacks.indexOf(callback)
    if (index !== -1) {
      callbacks.splice(index, 1)
    }
  }

  return {
    getTheme: getTheme,
    setTheme: setTheme,
    getResolvedTheme: getResolvedTheme,
    onThemeChange: onThemeChange,
    offThemeChange: offThemeChange,
    detectSystemTheme: detectSystemTheme,
    THEMES: THEMES
  }
}

module.exports = {
  createThemeManager,
  THEMES
}
