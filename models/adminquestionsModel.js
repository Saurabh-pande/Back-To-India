const db = require('../db');

const adminquestions = {
  getAll: cb => db.query("SELECT * FROM adminquestions", cb)
};

module.exports = adminquestions;