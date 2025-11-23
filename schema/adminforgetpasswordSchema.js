// schema/adminPasswordResetsSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initPasswordResetsSchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create admin table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin (
        admin_id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2️⃣ Create admin_password_resets table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_password_resets (
        reset_id INT AUTO_INCREMENT PRIMARY KEY,
        admin_id INT NOT NULL,
        token VARCHAR(255) NOT NULL,
        expires_at DATETIME NOT NULL,
        used TINYINT DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (admin_id) REFERENCES admin(admin_id) ON DELETE CASCADE
      )
    `);

    console.log('✅ admin_password_resets table created successfully!');
  } catch (err) {
    console.error('❌ Error creating admin_password_resets table:', err);
  }
}

// Run initializer
initPasswordResetsSchema();

module.exports = initPasswordResetsSchema;
