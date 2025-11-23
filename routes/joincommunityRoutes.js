const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db"); // async DB initializer
const { isLoggedIn } = require("../middleware/auth");

// ---------------------------
// GET: Join Community Page
// ---------------------------
router.get("/joincommunity", isLoggedIn, async (req, res) => {
  try {
    // Optional: if you need any DB data in future
    const pool = await initDatabase();
    res.render("joincommunity", { username: req.session.userUsername || null });
  } catch (err) {
    console.error("❌ Error rendering Join Community page:", err);
    res.status(500).send("Server Error");
  }
});

// ---------------------------
// POST: Save Community Member
// ---------------------------
router.post("/community/join", async (req, res) => {
  const { name, email, city, reason } = req.body;

  if (!name || !email || !city) {
    return res.json({ success: false, msg: "Name, Email, and City are required" });
  }

  try {
    const pool = await initDatabase();

    // Insert or update member (only one entry per email)
    await pool.query(
      `INSERT INTO community_members (name, email, city, reason)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         name=VALUES(name),
         city=VALUES(city),
         reason=VALUES(reason),
         updated_at=CURRENT_TIMESTAMP`,
      [name, email, city, reason]
    );

    res.json({ success: true });
  } catch (err) {
    console.error("POST /community/join error:", err);
    res.json({ success: false, msg: "Database error" });
  }
});

module.exports = router;
