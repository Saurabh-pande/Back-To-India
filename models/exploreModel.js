const db = require('../db');

const explore = {
  getAll: cb => db.query("SELECT * FROM explores", cb)
};

module.exports = explore;