const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db'); // DB helper
const { isLoggedOut } = require('../middleware/auth');

// ===============================
// GET /support - Show the support page
// ===============================
router.get('/', isLoggedOut, (req, res) => {
  try {
    res.render('support');
  } catch (err) {
    console.error("❌ Error rendering support page:", err);
    res.status(500).send('Server Error');
  }
});

// ===============================
// POST /support - Handle form submission
// ===============================
router.post('/', async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ success: false, msg: 'Request body missing' });
    }

    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, msg: 'All fields are required.' });
    }

    const pool = await initDatabase();

    const [result] = await pool.query(
      'INSERT INTO support_messages (name, email, message) VALUES (?, ?, ?)',
      [name.trim(), email.trim(), message.trim()]
    );

    console.log(`✅ New support message inserted. ID: ${result.insertId}`);

    res.json({
      success: true,
      msg: `Thank you ${name.trim()}! Your message has been sent. Our team will contact you soon.`
    });
  } catch (err) {
    console.error("❌ Error saving support message:", err);
    res.status(500).json({ success: false, msg: 'Server error. Please try again later.' });
  }
});

module.exports = router;
