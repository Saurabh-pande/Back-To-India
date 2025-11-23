// routes/adminsignupRoutes.js
const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { initDatabase } = require("../db"); // async DB initializer

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";
const JWT_EXPIRES_IN = "1h";

// ✅ Admin Signup Route (JWT-based)
router.post("/adminsignupRoutes", async (req, res) => {
  const { username, email, password } = req.body;

  // Validate request body
  if (!username || !email || !password) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  try {
    const pool = await initDatabase();

    // Check if username or email already exists
    const [existing] = await pool.query(
      "SELECT * FROM admin WHERE email = ? OR username = ?",
      [email, username]
    );

    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: "Email or username already exists" });
    }

    // Hash the password securely
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new admin into the database
    const [result] = await pool.query(
      "INSERT INTO admin (username, email, password) VALUES (?, ?, ?)",
      [username, email, hashedPassword]
    );

    // ✅ Generate JWT token for the new admin
    const token = jwt.sign({ adminId: result.insertId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    // ✅ Send token as httpOnly cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    // Respond with success
    res.status(201).json({ success: true, message: "Admin signup successful!" });

  } catch (err) {
    console.error("❌ Admin Signup Error:", err);

    if (err.code) console.error("MySQL Error Code:", err.code);

    res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
});

module.exports = router;
