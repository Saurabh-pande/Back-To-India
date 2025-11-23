const db = require('../db');

const school = {
  getAll: cb => db.query("SELECT * FROM school", cb)
};

module.exports = school;