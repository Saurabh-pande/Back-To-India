const express = require('express');
const router = express.Router();
const { logout } = require('../middleware/auth'); // your logout helper

// ------------------------------
// Normal User Logout
// ------------------------------
router.get('/logout', (req, res) => {
  // Redirect back to previous page, or fallback to home
  logout(req, res, req.headers.referer || '/');
});

module.exports = router;
