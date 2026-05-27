function createPagination(params = {}) {
  return {
    page: params.page || 1,
    pageSize: params.pageSize || 10
  }
}

function normalizeListResponse(result = {}) {
  return {
    list: result.list || [],
    total: result.total || 0
  }
}

module.exports = {
  createPagination,
  normalizeListResponse
}
