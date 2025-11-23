const db = require('../db');

const stories = {
  getAll: cb => db.query("SELECT * FROM stories", cb)
};

module.exports = stories;