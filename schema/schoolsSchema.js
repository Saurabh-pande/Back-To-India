// schema/schoolsSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initSchoolsSchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create schools table (no NULLs, tip_* removed)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS schools (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sector VARCHAR(255) NOT NULL UNIQUE,
        description TEXT NOT NULL,
        work_culture_title VARCHAR(255) NOT NULL,
        work_culture_description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 2️⃣ Sample schools data (no nulls, tip fields removed)
    const schoolsData = [
      {
        sector: 'Central Board of Secondary Education',
        description: 'CBSE is the most widespread board in India, known for its structured and comprehensive curriculum.',
        work_culture_title: 'Structured Learning',
        work_culture_description: 'Emphasizes systematic learning and regular assessments.'
      },
      {
        sector: 'Indian Certificate of Secondary Education',
        description: 'ICSE focuses on detailed study and strong English language skills.',
        work_culture_title: 'Detailed Curriculum',
        work_culture_description: 'Encourages analytical thinking and strong language skills.'
      },
      {
        sector: 'State Education Boards',
        description: 'Each state has its own curriculum emphasizing local culture and languages.',
        work_culture_title: 'Local Culture Focus',
        work_culture_description: 'Curriculum reflects state-specific values and traditions.'
      },
      {
        sector: 'Delhi Public School',
        description: 'English-medium school offering modern facilities, extracurricular activities, and strong academics.',
        work_culture_title: 'Modern Education Culture',
        work_culture_description: 'Emphasis on extracurricular activities and innovative teaching.'
      },
      {
        sector: 'Government Senior Secondary School',
        description: 'Publicly funded schools providing affordable education, particularly in rural areas.',
        work_culture_title: 'Public Service Education',
        work_culture_description: 'Focus on inclusive access and community engagement.'
      },
      {
        sector: 'Oberoi International School',
        description: 'Offers international curricula like IB and Cambridge for globally mobile families.',
        work_culture_title: 'Global Curriculum',
        work_culture_description: 'Encourages global perspectives and international exposure.'
      },
      {
        sector: 'Start Early',
        description: 'Admission can be competitive. Begin the application process at least 6 months ahead.',
        work_culture_title: 'Early Planning',
        work_culture_description: 'Prepare documents and schedule visits early.'
      },
      {
        sector: 'Documentation',
        description: 'Keep birth certificates, address proofs, and previous school records ready.',
        work_culture_title: 'Organized Records',
        work_culture_description: 'Ensure all certificates and proofs are complete and accessible.'
      },
      {
        sector: 'Visit Schools',
        description: 'Attend open houses and meet teachers to understand the environment and facilities.',
        work_culture_title: 'Campus Familiarity',
        work_culture_description: 'Gain firsthand experience of the school environment.'
      }
    ];

    // 3️⃣ Insert or update all schools
    await Promise.all(
      schoolsData.map(school =>
        pool.query(
          `INSERT INTO schools 
            (sector, description, work_culture_title, work_culture_description)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             description = VALUES(description),
             work_culture_title = VALUES(work_culture_title),
             work_culture_description = VALUES(work_culture_description),
             updated_at = CURRENT_TIMESTAMP
          `,
          [
            school.sector,
            school.description,
            school.work_culture_title,
            school.work_culture_description
          ]
        )
      )
    );

    console.log("✅ Schools schema created and seeded successfully (tip fields removed)!");
  } catch (err) {
    console.error("❌ Error initializing Schools schema:", err);
    process.exit(1);
  }
}

// Run script only if called directly
if (require.main === module) {
  initSchoolsSchema();
}

module.exports = initSchoolsSchema;
