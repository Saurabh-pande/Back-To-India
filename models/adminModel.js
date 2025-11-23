const db = require('../db');

const admin = {
  getAll: cb => db.query("SELECT * FROM admin", cb)
};

module.exports = admin;