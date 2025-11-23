const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { initDatabase } = require("../db");

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";
const JWT_EXPIRES_IN = "10h";

// ---------------------------
// Admin Login Route (JWT-based)
// ---------------------------
router.post("/adminloginRoutes", async (req, res) => {
  const { login, password } = req.body;

  if (!login || !password) {
    return res.status(400).json({
      success: false,
      message: "Email/Username and password are required.",
    });
  }

  try {
    const pool = await initDatabase();

    // Fetch admin by username or email
    const [rows] = await pool.query(
      "SELECT * FROM admin WHERE username = ? OR email = ?",
      [login, login]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid username or password." });
    }

    const admin = rows[0];

    // Compare hashed password
    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid username or password." });
    }

    // Generate JWT token
    const token = jwt.sign({ adminId: admin.admin_id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    // Set httpOnly cookie for adminToken
    res.cookie("adminToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // false on localhost
      sameSite: "lax",
      maxAge: 10 * 60 * 60 * 1000, // 10 hour
    });

    // Respond based on request type
    if (req.headers["content-type"]?.includes("application/json")) {
      return res.json({ success: true, message: "Admin login successful!", redirect: "/admin" });
    } else {
      return res.redirect("/admin");
    }
  } catch (err) {
    console.error("Admin Login Error:", err);
    return res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
});

module.exports = router;
