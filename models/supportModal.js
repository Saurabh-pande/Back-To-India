const db = require('../db');

const support = {
  getAll: cb => db.query("SELECT * FROM support", cb)
};

module.exports = support;