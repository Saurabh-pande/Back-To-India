const db = require('../db');

const housing = {
  getAll: cb => db.query("SELECT * FROM housing", cb)
};

module.exports = housing;