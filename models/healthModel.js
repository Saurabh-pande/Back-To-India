const db = require('../db');

const health = {
  getAll: cb => db.query("SELECT * FROM health", cb)
};

module.exports = health;