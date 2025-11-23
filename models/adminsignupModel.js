const db = require('../db');

const adminsignup = {
  getAll: cb => db.query("SELECT * FROM adminsignup ", cb)
};

module.exports = adminsignup;