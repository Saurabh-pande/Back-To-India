const db = require('../db');

const adminmentor = {
  getAll: cb => db.query("SELECT * FROM adminmentor", cb)
};

module.exports = adminmentor;