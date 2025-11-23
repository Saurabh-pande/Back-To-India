const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db"); // async DB initializer
const { isLoggedIn } = require("../middleware/auth");

// ✅ Privacy Policy page
router.get("/privacypolicy", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Fetch Privacy Policy content from DB
    const [terms] = await pool.query("SELECT * FROM privacy_policy ORDER BY id ASC");

    // Fetch contact details (only 1 row)
    const [contactRows] = await pool.query("SELECT * FROM contact_details LIMIT 1");
    const contact = contactRows[0] || {
      email: "support@backtoindia.in",
    };

    res.render("privacypolicy", {
      username: req.session?.userUsername || null,
      terms,
      contact
    });
  } catch (err) {
    console.error("❌ Error loading Privacy Policy page:", err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
