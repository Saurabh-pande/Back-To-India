const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db'); // async DB initializer
const { isLoggedIn } = require('../middleware/auth');

// ✅ Submit Community Question Route
router.post('/', isLoggedIn, async (req, res) => {
  const { name, email, question } = req.body;

  // Validation
  if (!name || !question) {
    return res.status(400).json({ error: 'Name and Question are required' });
  }

  try {
    const pool = await initDatabase();

    // Insert into community_questions
    const [result] = await pool.query(
      'INSERT INTO community_questions (name, email, question) VALUES (?, ?, ?)',
      [name, email || null, question]
    );

    // Fetch the inserted question
    const [rows] = await pool.query(
      'SELECT * FROM community_questions WHERE id = ?',
      [result.insertId]
    );

    res.json({ success: true, question: rows[0] });
  } catch (err) {
    console.error("DB Error:", err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;
