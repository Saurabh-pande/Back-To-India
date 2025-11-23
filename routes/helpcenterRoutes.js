const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db"); // async DB initializer
const { isLoggedIn } = require("../middleware/auth");

// ---------------------------
// GET: Help Center Page
// ---------------------------
router.get("/helpcenter", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Fetch FAQs
    const [faqs] = await pool.query(
      "SELECT faq_id, question, answer FROM helpcenter_faqs ORDER BY faq_id ASC"
    );

    // Fetch support info (assuming only 1 row)
    const [supportRows] = await pool.query(
      "SELECT email, phone FROM contact_details LIMIT 1"
    );
    const support = supportRows[0] || { email: '', phone: '' };

    res.render("helpcenter", { 
      username: req.session.userUsername || null,
      faqs,
      contact_details: support
    });
  } catch (err) {
    console.error("❌ Error rendering Help Center page:", err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
