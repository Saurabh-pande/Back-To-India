const db = require('../db');

const joincommunity = {
  getAll: cb => db.query("SELECT * FROM joincommunity", cb)
};

module.exports = joincommunity;