const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { initDatabase } = require("../db"); // async DB initializer
const { isLoggedOut } = require("../middleware/auth");

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";
const JWT_EXPIRES_IN = "1h";

// ===============================
// User Signup Route (JWT-based)
// ===============================
router.post("/signupRoutes", isLoggedOut, async (req, res) => {
  const { username, email, password, confirmPassword } = req.body;

  // ✅ Validate required fields
  if (!username || !email || !password || !confirmPassword) {
    return res.render('signup', { errorMessage: "All fields are required" });
  }

  // ✅ Check if passwords match
  if (password !== confirmPassword) {
    return res.render('signup', { errorMessage: "Passwords do not match" });
  }

  try {
    const pool = await initDatabase();

    // ✅ Check if username or email already exists
    const [existing] = await pool.query(
      "SELECT * FROM users WHERE email = ? OR username = ?",
      [email, username]
    );

    if (existing.length > 0) {
      return res.redirect('/login?message=User already registered. Please login.');
    }

    // ✅ Hash the password securely
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Insert new user into the database
    const [result] = await pool.query(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hashedPassword]
    );

    // ✅ Generate JWT token for the new user
    const token = jwt.sign({ userId: result.insertId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    // ✅ Send token as cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    // ✅ Redirect to homepage or dashboard after signup
    res.redirect('/');

  } catch (err) {
    console.error("❌ User Signup Error:", err);
    if (err.code) console.error("MySQL Error Code:", err.code);
    res.render('signup', { errorMessage: "Server error. Please try again." });
  }
});

module.exports = router;
