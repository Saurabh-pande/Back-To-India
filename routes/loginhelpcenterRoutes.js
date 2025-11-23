const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db"); // async DB initializer
const loginHelpCenterController = require("../controllers/loginhelpcenterController");
const { isLoggedOut } = require("../middleware/auth");

// ---------------------------
// GET: Login Help Center Page
// ---------------------------
router.get("/loginhelpcenter", isLoggedOut, async (req, res) => {
  try {
    const pool = await initDatabase(); // optional if you need DB access later

    await loginHelpCenterController.getloginhelpcenterPage(req, res);
  } catch (err) {
    console.error("❌ Error rendering Login Help Center page:", err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
