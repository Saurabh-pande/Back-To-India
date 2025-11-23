const { initDatabase } = require('../db');

async function initContactSchema() {
  try {
    const pool = await initDatabase();

    // ---------------------------
    // Contact Messages Table
    // ---------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL,
        mobile VARCHAR(20) DEFAULT NULL,
        message TEXT NOT NULL,
        accepted TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // ---------------------------
    // Support Links Table
    // ---------------------------
    await pool.query(`
      CREATE TABLE IF NOT EXISTS support_links (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        url VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // ---------------------------
    // Seed Default Support Links
    // ---------------------------
    const links = [
      ['Help Center', '/helpcenter'],
      ['Terms of Service', '/termservice'],
      ['Privacy Policy', '/privacypolicy']
    ];

    for (const link of links) {
      await pool.query(`
        INSERT INTO support_links (title, url)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE url = VALUES(url)
      `, link);
    }

    console.log("✅ Contact schema (with mobile + accepted) created and seeded successfully!");
  } catch (err) {
    console.error("❌ Error creating Contact schema:", err);
  }
}

// Run initializer
initContactSchema();

module.exports = initContactSchema;
