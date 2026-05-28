jest.mock('../../miniprogram/utils/track', () => ({
  track: jest.fn(),
  trackPageView: jest.fn(),
  trackPageLeave: jest.fn(),
  trackEvent: jest.fn(),
  trackTiming: jest.fn(),
  trackError: jest.fn()
}))

const track = require('../../miniprogram/utils/track')
const trackPageBehavior = require('../../miniprogram/behaviors/track-page')

describe('behaviors/track-page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should export a behavior config', () => {
    expect(trackPageBehavior).toBeDefined()
    expect(trackPageBehavior.pageLifetimes).toBeDefined()
    expect(trackPageBehavior.methods).toBeDefined()
  })

  it('should have show and hide page lifetimes', () => {
    expect(trackPageBehavior.pageLifetimes.show).toBeInstanceOf(Function)
    expect(trackPageBehavior.pageLifetimes.hide).toBeInstanceOf(Function)
  })

  it('should call trackPageView on show', () => {
    var context = {
      data: { _trackPageName: 'home' },
      route: 'pages/home/index',
      ...trackPageBehavior.methods
    }
    trackPageBehavior.pageLifetimes.show.call(context)
    expect(track.trackPageView).toHaveBeenCalledWith('home')
  })

  it('should call trackPageLeave on hide', () => {
    var context = {
      data: { _trackPageName: 'profile' },
      route: 'pages/profile/index',
      ...trackPageBehavior.methods
    }
    trackPageBehavior.pageLifetimes.hide.call(context)
    expect(track.trackPageLeave).toHaveBeenCalledWith('profile')
  })

  it('should fall back to route if no trackPageName set', () => {
    var context = {
      data: { _trackPageName: '' },
      route: 'pages/list/index',
      ...trackPageBehavior.methods
    }
    trackPageBehavior.pageLifetimes.show.call(context)
    expect(track.trackPageView).toHaveBeenCalledWith('pages/list/index')
  })

  it('should fall back to unknown if no route', () => {
    var context = {
      data: { _trackPageName: '' },
      route: '',
      ...trackPageBehavior.methods
    }
    trackPageBehavior.pageLifetimes.show.call(context)
    expect(track.trackPageView).toHaveBeenCalledWith('unknown')
  })

  it('setTrackPageName should update data', () => {
    var context = {
      data: { _trackPageName: '' },
      setData: jest.fn(function (obj) {
        Object.assign(this.data, obj)
      })
    }
    trackPageBehavior.methods.setTrackPageName.call(context, 'custom')
    expect(context.setData).toHaveBeenCalledWith({ _trackPageName: 'custom' })
  })
})
