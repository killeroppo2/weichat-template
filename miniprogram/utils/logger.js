function log(level, message, meta = {}) {
  const payload = {
    level,
    message,
    meta,
    timestamp: Date.now()
  }

  if (level === 'error') {
    console.error(payload)
    return
  }

  if (level === 'warn') {
    console.warn(payload)
    return
  }

  console.log(payload)
}

function info(message, meta) {
  log('info', message, meta)
}

function warn(message, meta) {
  log('warn', message, meta)
}

function error(message, meta) {
  log('error', message, meta)
}

module.exports = {
  log,
  info,
  warn,
  error
}
