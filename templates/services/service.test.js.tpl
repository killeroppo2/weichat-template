const { get__SERVICE_NAME_PASCAL__List, get__SERVICE_NAME_PASCAL__Detail } = require('../../../miniprogram/services/modules/__SERVICE_NAME__')

describe('services/modules/__SERVICE_NAME__', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('get__SERVICE_NAME_PASCAL__List', () => {
    it('should fetch list with params', () => {
      const result = get__SERVICE_NAME_PASCAL__List({ page: 1 })
      expect(result).toBeDefined()
    })
  })

  describe('get__SERVICE_NAME_PASCAL__Detail', () => {
    it('should fetch detail by id', () => {
      const result = get__SERVICE_NAME_PASCAL__Detail('123')
      expect(result).toBeDefined()
    })
  })
})
