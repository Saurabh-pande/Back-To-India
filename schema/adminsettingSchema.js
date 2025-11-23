const { initDatabase } = require('../db');

async function initAdminSettingsSchema() {
  try {
    const pool = await initDatabase();

    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        website_name VARCHAR(255) DEFAULT 'Back To India',
        website_logo VARCHAR(255),
        theme ENUM('Default','Dark','Blue') DEFAULT 'Default',
        email_notifications BOOLEAN DEFAULT TRUE,
        push_notifications BOOLEAN DEFAULT FALSE,
        user_signup_alerts BOOLEAN DEFAULT TRUE,
        weekly_reports BOOLEAN DEFAULT FALSE,
        username VARCHAR(100) DEFAULT 'admin',
        email VARCHAR(255) DEFAULT 'admin@example.com',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Insert default row if not exists
    await pool.query(`
      INSERT INTO admin_settings (id, website_name, website_logo, theme, email_notifications, push_notifications, user_signup_alerts, weekly_reports, username, email)
      VALUES (1, 'Back To India', '/uploads/logo.png', 'Default', TRUE, FALSE, TRUE, FALSE, 'admin', 'admin@example.com')
      ON DUPLICATE KEY UPDATE
        website_name=VALUES(website_name),
        website_logo=VALUES(website_logo),
        theme=VALUES(theme),
        email_notifications=VALUES(email_notifications),
        push_notifications=VALUES(push_notifications),
        user_signup_alerts=VALUES(user_signup_alerts),
        weekly_reports=VALUES(weekly_reports),
        username=VALUES(username),
        email=VALUES(email)
    `);

    console.log("✅ admin_settings table ready!");
  } catch (err) {
    console.error("❌ Error creating admin_settings schema:", err);
  }
}

// Run initializer immediately
initAdminSettingsSchema();

module.exports = initAdminSettingsSchema;
