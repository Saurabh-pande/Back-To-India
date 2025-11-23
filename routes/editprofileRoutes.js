const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const { initDatabase } = require("../db"); // async DB initializer
const { isLoggedIn } = require('../middleware/auth');

// ------------------------------
// GET Edit Profile Page
// ------------------------------
router.get("/edit-profile", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT id, username, email FROM users WHERE id = ?",
      [req.session.userId]
    );

    if (rows.length === 0) return res.redirect("/login");

    res.render("edit-profile", { user: rows[0] });
  } catch (err) {
    console.error("❌ Error fetching profile:", err);
    res.status(500).send("Server error");
  }
});

// ------------------------------
// POST Edit Profile (AJAX)
// ------------------------------
router.post("/edit-profile", isLoggedIn, async (req, res) => {
  const { username, email, password } = req.body;

  // ✅ Validate required fields
  if (!username || !email) {
    return res.json({ error: "All fields are required" });
  }

  try {
    const pool = await initDatabase();

    let query = "UPDATE users SET username = ?, email = ?";
    const params = [username, email];

    if (password && password.trim() !== "") {
      const hashedPassword = await bcrypt.hash(password, 10);
      query += ", password = ?";
      params.push(hashedPassword);
    }

    query += " WHERE id = ?";
    params.push(req.session.userId);

    await pool.query(query, params);

    res.json({ success: "Profile updated successfully!" });
  } catch (err) {
    console.error("❌ Error updating profile:", err);
    res.json({ error: "Failed to update profile" });
  }
});

module.exports = router;
