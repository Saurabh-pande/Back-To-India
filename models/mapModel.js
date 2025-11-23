const db = require('../db');

const map = {
  getAll: cb => db.query("SELECT * FROM map", cb)
};

module.exports = map;