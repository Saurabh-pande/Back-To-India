// routes/feedbacks.js
const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require('../middleware/auth');

// ============================
// GET: All Feedbacks Page
// ============================
router.get("/feedback", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    
    // Fetch all feedbacks sorted by latest
    const [feedback] = await pool.query(
      "SELECT * FROM feedback ORDER BY created_at DESC"
    );

    // Render the feedback.ejs page
    res.render("feedback", { feedback });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
