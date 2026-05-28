/**
 * Simple in-memory key-value store for testing.
 */
const store = {};

function get(key) {
  return store[key] !== undefined ? store[key] : undefined;
}

function set(key, value) {
  store[key] = value;
}

function remove(key) {
  delete store[key];
}

function clear() {
  Object.keys(store).forEach(function (key) {
    delete store[key];
  });
}

function getAll() {
  return Object.assign({}, store);
}

module.exports = {
  get,
  set,
  remove,
  clear,
  getAll
};
