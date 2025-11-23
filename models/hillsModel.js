const db = require('../db');

const hills = {
  getAll: cb => db.query("SELECT * FROM hills", cb)
};

module.exports = hills;