const db = require('../db');

const adminprofile = {
  getAll: cb => db.query("SELECT * FROM adminprofile", cb)
};

module.exports = adminprofile;