const db = require('../db');

const community = {
  getAll: cb => db.query("SELECT * FROM communities", cb)
};

module.exports = community;