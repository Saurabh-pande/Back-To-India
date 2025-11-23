const db = require('../db');

const home = {
  getAll: cb => db.query("SELECT * FROM home", cb)
};

module.exports = home;