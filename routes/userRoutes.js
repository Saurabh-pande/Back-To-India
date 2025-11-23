// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db'); // async DB initializer
const bcrypt = require('bcrypt'); // for hashed passwords
const { isLoggedOut } = require('../middleware/auth');

// ---------------------------
// POST: /login
// ---------------------------
router.post('/login', isLoggedOut, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send('Email and password are required');
  }

  try {
    const pool = await initDatabase();

    // Fetch user by email
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];

    if (!user) {
      return res.status(401).send('Invalid email or password');
    }

    // Check if user is blocked
    if (user.status === 'Blocked') {
      return res.status(403).send('Your account is blocked. Contact admin.');
    }

    // Compare password (hashed)
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).send('Invalid email or password');
    }

    // Successful login
    req.session.userLoggedIn = true;
    req.session.userId = user.id;
    req.session.userUsername = user.username; // optional, for templates

    res.redirect('/'); // user dashboard/homepage
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
