const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ------------------------------
// GET Contact Page
// ------------------------------
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // Fetch latest contact details
    const [contactRows] = await pool.query(
      `SELECT * FROM contact_details ORDER BY id DESC LIMIT 1`
    );

    const contact = contactRows.length > 0 ? contactRows[0] : null;

    res.render("contact", { 
      username: req.session?.userUsername || null,
      contact 
    });
  } catch (err) {
    console.error("❌ Error fetching contact info:", err);
    res.render("contact", { username: req.session?.userUsername || null, contact: null });
  }
});

// ------------------------------
// POST Contact Form Submission
// ------------------------------
router.post("/", async (req, res) => {
  try {
    const { name, email, mobile, message } = req.body;

    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: "Name, email, and message are required" });
    }

    const pool = await initDatabase();

    // Insert message into DB
    const [result] = await pool.query(
      `INSERT INTO contact_messages (name, email, mobile, message)
       VALUES (?, ?, ?, ?)`,
      [name, email, mobile || null, message]
    );

    console.log("✅ Contact message saved:", result.insertId);

    // Respond with success
    res.json({ success: true, message: "Message sent successfully!" });
  } catch (err) {
    console.error("❌ DB Insert Error:", err);
    res.status(500).json({ success: false, error: "Server error. Please try again." });
  }
});

module.exports = router;
