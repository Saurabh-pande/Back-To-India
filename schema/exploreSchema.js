// schema/exploreSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initExploreSchema() {
  try {
    const pool = await initDatabase();

    // =========================
    // 1️⃣ Create explore table
    // =========================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS explore (
        explore_id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        image_url VARCHAR(255) NOT NULL,
        link_url VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ Explore table created successfully!");

    // =========================
    // 2️⃣ Seed explore table
    // =========================
    const exploreItems = [
      ['Jobs', '/images/WhatsApp Image 2025-07-28 at 12.13.32_2f0c5e83.jpg', '/job'],
      ['Housing', '/images/housing.webp', '/housing'],
      ['Schools', '/images/images.jpeg', '/school'],
      ['Healthcare', '/images/stethescope.jpeg', '/health'],
      ['Our Map', '/images/1430100469-122_india1AD (1).jpg', '/map'],
      ['Hills', '/images/photo-1750688650017-c3090567942f.avif', '/hills'],
      ['Higher Education', '/images/graduation.png', '/education']
    ];

    for (let item of exploreItems) {
      await pool.query(`
        INSERT INTO explore (title, image_url, link_url)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE
          image_url = VALUES(image_url),
          link_url = VALUES(link_url)
      `, item);
    }

    console.log("✅ Explore table seeded successfully!");
  } catch (err) {
    console.error("❌ Error creating/seeding Explore table:", err);
  }
}

// Run initializer
initExploreSchema();

module.exports = initExploreSchema;
