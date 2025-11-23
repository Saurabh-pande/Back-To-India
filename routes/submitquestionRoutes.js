const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isLoggedIn } = require('../middleware/auth');

// ===============================
// Submit a new question
// ===============================
router.post('/', isLoggedIn, async (req, res) => {
  const { title, description, category } = req.body;

  if (!title || !description || !category) {
    return res.status(400).json({ success: false, message: 'Title, description, and category are required' });
  }

  try {
    const pool = await initDatabase();
    const userEmail = req.session.user.email;

    // Validate category exists and get its ID
    const [catCheck] = await pool.query("SELECT id FROM categories WHERE id = ?", [category]);
    if (catCheck.length === 0) {
      return res.status(400).json({ success: false, message: "Invalid category selected" });
    }
    const categoryId = catCheck[0].id;

    // Insert question
    const [result] = await pool.query(
      `INSERT INTO questions 
        (user_email, title, description, category, status, view_count, answer_count)
       VALUES (?, ?, ?, ?, 'Published', 0, 0)`,
      [userEmail, title, description, categoryId]
    );

    // Fetch inserted question with user info
    const [[question]] = await pool.query(
      `SELECT q.*, u.username, u.profile_pic 
       FROM questions q 
       LEFT JOIN users u ON q.user_email = u.email
       WHERE q.id = ?`,
      [result.insertId]
    );

    res.json({ success: true, question });
  } catch (err) {
    console.error("DB Error:", err);
    res.status(500).json({ success: false, message: "Server error", details: err.message });
  }
});

module.exports = router;
