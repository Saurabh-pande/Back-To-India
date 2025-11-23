const db = require('../db');

const adminlogin = {
  getAll: cb => db.query("SELECT * FROM adminlogin", cb)
};

module.exports = adminlogin;