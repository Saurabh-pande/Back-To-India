const { initDatabase } = require('../db');

async function initSupportSchema() {
  try {
    const pool = await initDatabase();

    await pool.query(`
      CREATE TABLE IF NOT EXISTS support_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        status ENUM('Pending','Accepted') DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log("✅ Support schema created successfully!");
  } catch (err) {
    console.error("❌ Error creating support schema:", err);
  }
}

initSupportSchema();
module.exports = initSupportSchema;
