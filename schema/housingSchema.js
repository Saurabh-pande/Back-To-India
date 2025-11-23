// schema/housingSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initHousingSchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create housing table (removed tip_title and tip_description)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS housing (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sector VARCHAR(255) NOT NULL UNIQUE,
        description TEXT NOT NULL,
        work_culture_title VARCHAR(255),
        work_culture_description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 2️⃣ Insert housing data (no tip fields)
    const housingData = [
      {
        sector: 'Co-living Spaces',
        description: 'Modern shared living spaces with community events and amenities.',
        work_culture_title: 'Shared Amenities Culture',
        work_culture_description: 'Residents respect common spaces and community rules.'
      },
      {
        sector: 'Serviced Apartments',
        description: 'Fully furnished apartments with housekeeping and facilities included.',
        work_culture_title: 'Service Culture',
        work_culture_description: 'Apartment management ensures smooth operations and upkeep.'
      },
      {
        sector: 'Independent Villas',
        description: 'Spacious villas in premium neighborhoods with private gardens.',
        work_culture_title: 'Privacy & Safety Culture',
        work_culture_description: 'Emphasis on personal space, security, and neighborhood etiquette.'
      },
      {
        sector: 'Studio Apartments',
        description: 'Compact, affordable apartments ideal for singles or couples.',
        work_culture_title: 'Efficiency Culture',
        work_culture_description: 'Optimize space and utilities for practical living.'
      }
    ];

    // 3️⃣ Insert or update housing entries
    await Promise.all(
      housingData.map(house =>
        pool.query(
          `INSERT INTO housing 
            (sector, description, work_culture_title, work_culture_description)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             description = VALUES(description),
             work_culture_title = VALUES(work_culture_title),
             work_culture_description = VALUES(work_culture_description),
             updated_at = CURRENT_TIMESTAMP
          `,
          [
            house.sector,
            house.description,
            house.work_culture_title,
            house.work_culture_description
          ]
        )
      )
    );

    console.log("✅ Housing schema created and seeded successfully (tip fields removed)!");
  } catch (err) {
    console.error("❌ Error initializing Housing schema:", err);
    process.exit(1);
  }
}

// Run script only if called directly
if (require.main === module) {
  initHousingSchema();
}

module.exports = initHousingSchema;
