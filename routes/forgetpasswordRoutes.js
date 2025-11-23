const express = require("express");
const router = express.Router();
const { isLoggedOut } = require("../middleware/auth"); // restrict to logged-out users
const forgetpasswordController = require("../controllers/forgetpasswordController");

// ------------------------------
// Forgot Password Page (Restricted to logged-out users)
// ------------------------------
router.get("/forgotpassword", isLoggedOut, forgetpasswordController.getForgotPasswordPage);

module.exports = router;
