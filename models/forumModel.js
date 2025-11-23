const db = require('../db');

const forum = {
  getAll: cb => db.query("SELECT * FROM forums", cb)
};

module.exports = forum;