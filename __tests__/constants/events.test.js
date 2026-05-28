const { EVENTS } = require('../../miniprogram/constants/events')

describe('event constants', () => {
  it('should export EVENTS object', () => {
    expect(EVENTS).toBeDefined()
    expect(typeof EVENTS).toBe('object')
  })

  it('should define user events', () => {
    expect(EVENTS.USER_LOGIN).toBe('user:login')
    expect(EVENTS.USER_LOGOUT).toBe('user:logout')
    expect(EVENTS.SESSION_REFRESH).toBe('session:refresh')
  })

  it('should define order events', () => {
    expect(EVENTS.ORDER_CREATED).toBe('order:created')
    expect(EVENTS.ORDER_UPDATED).toBe('order:updated')
    expect(EVENTS.ORDER_DELETED).toBe('order:deleted')
  })

  it('should define network events', () => {
    expect(EVENTS.NETWORK_CHANGE).toBe('network:change')
    expect(EVENTS.NETWORK_ONLINE).toBe('network:online')
    expect(EVENTS.NETWORK_OFFLINE).toBe('network:offline')
  })

  it('should define app events', () => {
    expect(EVENTS.APP_SHOW).toBe('app:show')
    expect(EVENTS.APP_HIDE).toBe('app:hide')
    expect(EVENTS.PAGE_READY).toBe('page:ready')
  })

  it('should define theme event', () => {
    expect(EVENTS.THEME_CHANGE).toBe('theme:change')
  })

  it('should define data events', () => {
    expect(EVENTS.DATA_SYNC).toBe('data:sync')
  })

  it('should define error events', () => {
    expect(EVENTS.ERROR_OCCURRED).toBe('error:occurred')
  })

  it('should have unique values', () => {
    const values = Object.values(EVENTS)
    const unique = new Set(values)
    expect(unique.size).toBe(values.length)
  })
})
