function hasPermission(permissionCode, permissions = []) {
  return permissions.includes(permissionCode)
}

module.exports = {
  hasPermission
}
