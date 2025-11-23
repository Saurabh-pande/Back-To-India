const db = require('../db');

const adminsetting = {
  getAll: cb => db.query("SELECT * FROM adminsetting", cb)
};

module.exports = adminsetting;