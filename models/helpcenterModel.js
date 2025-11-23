const db = require('../db');

const helpcenter = {
  getAll: cb => db.query("SELECT * FROM helpcenter", cb)
};

module.exports = helpcenter;