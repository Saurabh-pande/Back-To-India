// schema/healthcareSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initHealthcareSchema() {
  try {
    const pool = await initDatabase();

    // 🧱 Create the healthcare table (removed tip_title & tip_description)
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS healthcare (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sector VARCHAR(255) NOT NULL UNIQUE,
        description TEXT NOT NULL,
        work_culture_title VARCHAR(255) NOT NULL,
        work_culture_description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `;

    await pool.query(createTableQuery);
    console.log("✅ Healthcare table created successfully (without tip columns)!");

    // 🧩 Sample data (without tip fields)
    const healthcareData = [
      [
        "Public Healthcare",
        "Government hospitals and clinics that provide free or low-cost healthcare across India.",
        "Public Health System",
        "Public healthcare staff follow standardized government policies with a focus on accessibility and outreach."
      ],
      [
        "Private Healthcare",
        "Privately run hospitals and diagnostic centers offering specialized care and shorter wait times.",
        "Private Sector Efficiency",
        "Private institutions maintain professionalism and emphasize technology, patient care, and efficiency."
      ],
      [
        "Telemedicine",
        "Digital healthcare services providing remote consultations, prescriptions, and monitoring.",
        "Digital Health Work Culture",
        "Tech-driven healthcare professionals focus on innovation, flexibility, and global accessibility."
      ]
    ];

    // 🧾 Insert sample data
    for (let entry of healthcareData) {
      await pool.query(
        `INSERT INTO healthcare 
          (sector, description, work_culture_title, work_culture_description)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
          description = VALUES(description),
          work_culture_title = VALUES(work_culture_title),
          work_culture_description = VALUES(work_culture_description);`,
        entry
      );
    }

    console.log("✅ Sample healthcare data inserted successfully!");
  } catch (err) {
    console.error("❌ Error initializing Healthcare schema:", err);
  }
}

// Initialize schema
initHealthcareSchema();

module.exports = initHealthcareSchema;
