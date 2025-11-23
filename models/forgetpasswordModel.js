const db = require('../db');

const forgetpassword = {
  getAll: cb => db.query("SELECT * FROM forgetpassword", cb)
};

module.exports = forgetpassword;