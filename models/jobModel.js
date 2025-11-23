const db = require('../db');

const job = {
  getAll: cb => db.query("SELECT * FROM job", cb)
};

module.exports = job;