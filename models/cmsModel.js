const db = require('../db');

const cms = {
  getAll: cb => db.query("SELECT * FROM cms", cb)
};

module.exports = cms;