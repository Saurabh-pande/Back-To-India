const db = require('../db');

const admincategory = {
  getAll: cb => db.query("SELECT * FROM admincategory", cb)
};

module.exports = admincategory;