const db = require('../db');

const privacypolicy = {
  getAll: cb => db.query("SELECT * FROM privacypolicies", cb)
};

module.exports = privacypolicy;