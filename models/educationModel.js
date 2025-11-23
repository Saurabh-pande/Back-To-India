const db = require('../db');

const education = {
  getAll: cb => db.query("SELECT * FROM educations", cb)
};

module.exports = education;