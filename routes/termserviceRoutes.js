const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db"); // async DB initializer
const { isLoggedIn } = require("../middleware/auth");

// ---------------------------
// GET: Terms of Service Page
// ---------------------------
router.get("/termservice", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Fetch all terms ordered by ID
    const [terms] = await pool.query(
      "SELECT id, title, content, category FROM termservice ORDER BY id ASC"
    );

    // Fetch contact details (only 1 row)
    const [contactRows] = await pool.query("SELECT * FROM contact_details LIMIT 1");
    const contact = contactRows[0] || {
      email: "support@backtoindia.in",
      phone: "+91 12345 67890"
    };

    // Render page using JWT-authenticated user
    res.render("termservice", {
      username: req.user?.username || null, // username from JWT
      terms,
      contact
    });
  } catch (err) {
    console.error("❌ Error loading Terms of Service page:", err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
