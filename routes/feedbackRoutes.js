const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db'); // async DB initializer
const { isLoggedIn } = require('../middleware/auth');

// ---------------------------
// POST /feedback
// ---------------------------
router.post('/', isLoggedIn, async (req, res) => {
  const { user_name, user_email, feedback_text, feedback_date, rating } = req.body;

  // ✅ Validate required fields
  if (!user_name || !user_email || !feedback_text || !rating) {
    return res.status(400).json({ error: 'Name, email, message, and rating are required' });
  }

  try {
    const pool = await initDatabase();

    // Insert feedback with provided date or current date
    const [result] = await pool.query(
      `INSERT INTO feedback (user_name, user_email, feedback_text, feedback_date, rating)
       VALUES (?, ?, ?, ?, ?)`,
      [
        user_name,
        user_email,
        feedback_text,
        feedback_date || new Date().toISOString().split('T')[0],
        rating
      ]
    );

    res.json({
      success: true,
      feedback: {
        feedback_id: result.insertId,
        user_name,
        user_email,
        feedback_text,
        feedback_date: feedback_date || new Date().toISOString().split('T')[0],
        rating
      },
      message: '✅ Feedback submitted successfully!'
    });
  } catch (err) {
    console.error('❌ Error submitting feedback:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
