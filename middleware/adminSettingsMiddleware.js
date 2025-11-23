const { initDatabase } = require("../db");

async function adminSettingsMiddleware(req, res, next) {
  try {
    const pool = await initDatabase();
    const [rows] = await pool.query("SELECT * FROM admin_settings WHERE id=1");

    if (rows.length) {
      // make settings available to all templates
      res.locals.adminSettings = rows[0];
    } else {
      res.locals.adminSettings = {};
    }
    next();
  } catch (err) {
    console.error("❌ Error fetching admin settings for middleware:", err);
    res.locals.adminSettings = {};
    next();
  }
}

module.exports = adminSettingsMiddleware;
