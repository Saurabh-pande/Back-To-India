const db = require('../db');

const mentorship = {
  getAll: cb => db.query("SELECT * FROM mentorship", cb)
};

module.exports = mentorship;