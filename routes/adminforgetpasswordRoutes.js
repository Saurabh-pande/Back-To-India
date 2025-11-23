const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db"); // async DB initializer
const adminforgetpasswordController = require("../controllers/adminforgetpasswordController");

// GET: Admin Forget Password Page
router.get("/adminforgetpassword", async (req, res, next) => {
  try {
    const pool = await initDatabase(); // ensure DB connection is ready
    await adminforgetpasswordController.getadminForgetPasswordPage(req, res, pool);
  } catch (err) {
    console.error("GET /adminforgetpassword error:", err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
