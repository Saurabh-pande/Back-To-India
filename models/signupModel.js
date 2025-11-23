const db = require('../db');

const signup = {
  getAll: cb => db.query("SELECT * FROM signup", cb)
};

module.exports = signup;