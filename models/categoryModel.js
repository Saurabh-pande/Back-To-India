const db = require('../db');

const category = {
  getAll: cb => db.query("SELECT * FROM categories", cb)
};

module.exports = category;