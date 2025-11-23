const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth"); // Import middleware

// ===============================
// Create a new city group (restricted)
// ===============================
router.post("/", isLoggedIn, async (req, res) => {
  const { group_name, description, organizer, organizer_email, city } = req.body;

  // ✅ Validate required fields
  if (!group_name || !description || !organizer || !city) {
    return res.status(400).json({ success: false, error: "Required fields are missing" });
  }

  try {
    const pool = await initDatabase();

    const [result] = await pool.query(
      `INSERT INTO city_groups (group_name, description, organizer, organizer_email, city)
       VALUES (?, ?, ?, ?, ?)`,
      [group_name, description, organizer, organizer_email || null, city]
    );

    // ✅ Return success
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error("❌ DB Error (city_groups insert):", err);
    res.status(500).json({ success: false, error: "Server error. Please try again later." });
  }
});

module.exports = router;
