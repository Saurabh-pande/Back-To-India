const db = require('../db');

const tax = {
  getAll: cb => db.query("SELECT * FROM tax", cb)
};

module.exports = tax;