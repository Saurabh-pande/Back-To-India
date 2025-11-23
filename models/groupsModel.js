const db = require('../db');

const groups = {
  getAll: cb => db.query("SELECT * FROM groups", cb)
};

module.exports = groups;