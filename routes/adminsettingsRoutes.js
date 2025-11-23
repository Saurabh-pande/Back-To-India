// routes/adminSettingsRoutes.js
const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const multer = require("multer");
const path = require("path");

// ================= Middleware: check if admin is logged in =================
function isAdminLoggedIn(req, res, next) {
  if (req.session && req.session.adminId) return next();
  res.redirect("/adminlogin");
}

// ================= Helper: get admin info =================
async function getAdmin(session) {
  if (!session.adminId) return null;
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query('SELECT * FROM admin WHERE admin_id=?', [session.adminId]);
    return rows[0] || {
      username: 'Admin',
      profile_photo: '/images/admin-avatar.png',
      full_name: 'Admin',
      email: '',
      phone: '',
      role: 'Administrator'
    };
  } catch (err) {
    console.error('❌ Error fetching admin info:', err);
    return {
      username: 'Admin',
      profile_photo: '/images/admin-avatar.png',
      full_name: 'Admin',
      email: '',
      phone: '',
      role: 'Administrator'
    };
  }
}

// ================= Multer Storage =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../public/uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, "logo" + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ================= GET: Admin Settings Page =================
router.get("/adminsettings", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT * FROM admin_settings WHERE id=1");
    if (!rows.length) return res.status(404).send("Admin settings not found");

    const admin = await getAdmin(req.session);
    res.render("adminsettings", { ...rows[0], admin });
  } catch (err) {
    console.error("❌ Error fetching admin settings:", err);
    res.status(500).send("Server Error");
  }
});

// ================= POST: Update General Settings =================
router.post("/adminsettings/update-general", isAdminLoggedIn, upload.single("website_logo"), async (req, res) => {
  try {
    const pool = await initDatabase();
    const { website_name, theme } = req.body;
    const website_logo = req.file ? "/uploads/" + req.file.filename : null;

    await pool.query(
      `UPDATE admin_settings
       SET website_name=?, theme=?, website_logo=COALESCE(?, website_logo)
       WHERE id=1`,
      [website_name, theme, website_logo]
    );

    res.redirect("/adminsettings");
  } catch (err) {
    console.error("❌ Error updating general settings:", err);
    res.status(500).send("Server Error");
  }
});

// ================= POST: Update Notification Settings =================
router.post("/adminsettings/update-notifications", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { email_notifications, push_notifications, user_signup_alerts, weekly_reports } = req.body;

    await pool.query(
      `UPDATE admin_settings SET
        email_notifications=?, push_notifications=?, user_signup_alerts=?, weekly_reports=?
       WHERE id=1`,
      [
        email_notifications ? 1 : 0,
        push_notifications ? 1 : 0,
        user_signup_alerts ? 1 : 0,
        weekly_reports ? 1 : 0
      ]
    );

    res.redirect("/adminsettings");
  } catch (err) {
    console.error("❌ Error updating notification settings:", err);
    res.status(500).send("Server Error");
  }
});

// ================= POST: Update Account Settings =================
router.post("/adminsettings/update-account", isAdminLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const { username, email } = req.body;

    await pool.query(
      `UPDATE admin_settings SET username=?, email=? WHERE id=1`,
      [username, email]
    );

    res.redirect("/adminsettings");
  } catch (err) {
    console.error("❌ Error updating account settings:", err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
