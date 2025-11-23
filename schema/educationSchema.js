const { initDatabase } = require('../db'); // async DB initializer

async function initEducationSchema() {
  try {
    const pool = await initDatabase();

    // Create higher_education table without tip columns
    await pool.query(`
      CREATE TABLE IF NOT EXISTS higher_education (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sector VARCHAR(255) NOT NULL UNIQUE,
        description TEXT NOT NULL,
        work_culture_title VARCHAR(255) NOT NULL,
        work_culture_description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Clear old data
    await pool.query('DELETE FROM higher_education');

    // Seed data without tip columns
    const data = [
      [
        'Indian Institutes of Technology (IITs)',
        'Premier engineering and technology institutes with global recognition.',
        'Campus Culture',
        'Vibrant student life, technical clubs, and collaborative learning environments.'
      ],
      [
        'Indian Institutes of Management (IIMs)',
        'Leading business schools offering MBA and executive programs.',
        'Professional Culture',
        'Networking, case-study approach, and leadership-focused programs.'
      ],
      [
        'Universities',
        'Wide range of universities offering courses in arts, science, commerce, and more.',
        'Academic Environment',
        'Diverse learning experiences with research opportunities and extracurricular activities.'
      ],
      [
        'Medical Colleges',
        'Top medical colleges for MBBS, nursing, and allied health studies.',
        'Clinical Training',
        'Hands-on patient care experience, internships, and exposure to advanced medical facilities.'
      ],
      [
        'Research Institutes',
        'Institutes specializing in advanced research across various disciplines.',
        'Research Culture',
        'Collaborative projects, laboratory work, and academic publishing.'
      ],
      [
        'Distance & Online Education',
        'Flexible study options through recognized distance learning programs.',
        'Remote Learning Culture',
        'Self-paced study, online collaboration, and flexible schedules.'
      ]
    ];

    for (let row of data) {
      await pool.query(`
        INSERT INTO higher_education 
        (sector, description, work_culture_title, work_culture_description)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
          description = VALUES(description),
          work_culture_title = VALUES(work_culture_title),
          work_culture_description = VALUES(work_culture_description)
      `, row);
    }

    console.log("✅ Higher education table created and seeded successfully!");
  } catch (err) {
    console.error("❌ Error initializing Higher Education schema:", err);
  }
}

// Run initializer
initEducationSchema();

module.exports = initEducationSchema;
