const db = require('../db');

const questions = {
  getAll: cb => db.query("SELECT * FROM questions", cb)
};

module.exports = questions;