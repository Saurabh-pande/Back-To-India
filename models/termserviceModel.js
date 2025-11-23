const db = require('../db');

const termservice = {
  getAll: cb => db.query("SELECT * FROM termservice", cb)
};

module.exports = termservice;