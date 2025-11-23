const db = require('../db');

const blockedusers = {
  getAll: cb => db.query("SELECT * FROM blockedusers", cb)
};

module.exports = blockedusers;