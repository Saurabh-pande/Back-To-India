const db = require('../db');

const login = {
  getAll: cb => db.query("SELECT * FROM login", cb)
};

module.exports = login;