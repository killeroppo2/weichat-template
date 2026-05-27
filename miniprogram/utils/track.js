const logger = require('./logger')

function track(eventName, payload = {}) {
  logger.info(`track:${eventName}`, payload)
}

module.exports = {
  track
}
