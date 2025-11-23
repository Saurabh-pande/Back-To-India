const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { initDatabase } = require("../db");
const { isLoggedOut, isLoggedIn } = require("../middleware/auth");

// =============================
// 🔐 Configuration
// =============================
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";
const SESSION_EXPIRY = "12h";      // default session (12 hours)
const REMEMBER_EXPIRY = "7d";      // "Remember Me" session (7 days)

// =============================
// 🧩 POST: User Registration
// =============================
router.post("/register", isLoggedOut, async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    if (!username || !email || !password || !confirmPassword) {
      return res.render("register", {
        errorMessage: "All fields are required.",
      });
    }

    if (password !== confirmPassword) {
      return res.render("register", {
        errorMessage: "Passwords do not match.",
      });
    }

    const pool = await initDatabase();

    // Check if username or email already exists
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1",
      [username, email]
    );

    if (existing.length > 0) {
      return res.render("register", {
        errorMessage: "Username or email already exists.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user
    await pool.query(
      "INSERT INTO users (username, email, password, status) VALUES (?, ?, ?, 'Active')",
      [username, email, hashedPassword]
    );

    res.redirect("/login");
  } catch (err) {
    console.error("❌ Registration Error:", err);
    res.render("register", {
      errorMessage: "Something went wrong. Please try again later.",
    });
  }
});

// =============================
// 🧩 POST: User Login (JWT-based)
// =============================
router.post("/login", isLoggedOut, async (req, res) => {
  try {
    const { login, password, rememberMe } = req.body; // login = username or email

    // 1️⃣ Validate input
    if (!login || !password) {
      return res.render("login", {
        errorMessage: "Email/Username and Password are required.",
      });
    }

    // 2️⃣ Get user from database
    const pool = await initDatabase();
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE username = ? OR email = ? LIMIT 1",
      [login, login]
    );

    if (!rows || rows.length === 0) {
      return res.render("login", { errorMessage: "Invalid credentials." });
    }

    const user = rows[0];

    // 3️⃣ Check if blocked
    if (user.status === "Blocked") {
      return res.render("login", {
        errorMessage: "Your account has been blocked. Contact support.",
      });
    }

    // 4️⃣ Verify password
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.render("login", { errorMessage: "Invalid credentials." });
    }

    // 5️⃣ Set token expiry based on "Remember Me"
    const expiresIn = rememberMe ? REMEMBER_EXPIRY : SESSION_EXPIRY;
    const cookieMaxAge = rememberMe
      ? 7 * 24 * 60 * 60 * 1000 // 7 days
      : 12 * 60 * 60 * 1000;    // 12 hours

    // 6️⃣ Generate JWT token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn });

    // 7️⃣ Store JWT token in secure HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Use HTTPS in production
      sameSite: "lax",
      maxAge: cookieMaxAge,
    });

    // 8️⃣ Redirect to homepage after successful login
    res.redirect("/");

  } catch (err) {
    console.error("❌ Login Error:", err);
    res.render("login", {
      errorMessage: "Something went wrong. Please try again later.",
    });
  }
});

// =============================
// 🚪 GET: Login Page
// =============================
router.get("/login", isLoggedOut, (req, res) => {
  res.render("login", { errorMessage: null });
});

// =============================
// 🚪 GET: Register Page
// =============================
router.get("/register", isLoggedOut, (req, res) => {
  res.render("register", { errorMessage: null });
});

// =============================
// 🚪 GET: Logout
// =============================
router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});

module.exports = router;
