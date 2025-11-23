const db = require('../db');

const adminmanage = {
  getAll: cb => db.query("SELECT * FROM adminmanage", cb)
};

module.exports = adminmanage;