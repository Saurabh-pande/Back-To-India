// schema/communitySchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initCommunitySchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create community_members table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS community_members (
        member_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        city VARCHAR(100) NOT NULL,
        reason TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 2️⃣ Insert sample member
    const member = ['John Doe', 'john@example.com', 'Bangalore', 'Networking'];
    await pool.query(
      `INSERT INTO community_members (name, email, city, reason)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         city = VALUES(city),
         reason = VALUES(reason)`,
      member
    );

    console.log("✅ Community schema created and seeded successfully!");
  } catch (err) {
    console.error("❌ Error initializing Community schema:", err);
  }
}

initCommunitySchema();

module.exports = initCommunitySchema;
