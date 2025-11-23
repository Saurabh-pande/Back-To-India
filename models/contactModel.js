const db = require('../db');

const contact = {
  getAll: cb => db.query("SELECT * FROM contacts", cb)
};

module.exports = contact;