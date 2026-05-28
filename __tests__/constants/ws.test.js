const { WS_STATE, WS_EVENT } = require('../../miniprogram/constants/ws')

describe('constants/ws', () => {
  describe('WS_STATE', () => {
    it('should have all connection states', () => {
      expect(WS_STATE.DISCONNECTED).toBe('disconnected')
      expect(WS_STATE.CONNECTING).toBe('connecting')
      expect(WS_STATE.CONNECTED).toBe('connected')
      expect(WS_STATE.RECONNECTING).toBe('reconnecting')
      expect(WS_STATE.DISCONNECTING).toBe('disconnecting')
    })
  })

  describe('WS_EVENT', () => {
    it('should have all event types', () => {
      expect(WS_EVENT.OPEN).toBe('open')
      expect(WS_EVENT.CLOSE).toBe('close')
      expect(WS_EVENT.ERROR).toBe('error')
      expect(WS_EVENT.MESSAGE).toBe('message')
      expect(WS_EVENT.RECONNECT).toBe('reconnect')
      expect(WS_EVENT.STATE_CHANGE).toBe('stateChange')
    })
  })
})
