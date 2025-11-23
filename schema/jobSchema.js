// schema/jobsSchema.js
const { initDatabase } = require('../db');

async function initJobSchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create jobs table with UNIQUE constraint on (category_id, sector)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS jobs (
        job_id INT AUTO_INCREMENT PRIMARY KEY,
        category_id INT DEFAULT NULL,
        sector VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        work_culture_title VARCHAR(255),
        work_culture_description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
        UNIQUE KEY unique_category_sector (category_id, sector)
      )
    `);

    // 2️⃣ Default seed data (executed only if table is empty)
    const [existing] = await pool.query(`SELECT COUNT(*) AS count FROM jobs`);
    if (existing[0].count === 0) {
      const jobs = [
        {
          sector: 'Information Technology',
          description: 'India’s IT sector is rapidly growing with new opportunities in software development, AI, and cloud computing.',
          work_culture_title: 'Innovation Culture',
          work_culture_description: 'Encourages creativity and continuous learning across roles.',
          category_id: 1
        },
        {
          sector: 'Healthcare',
          description: 'Opportunities exist in hospitals, clinics, and health tech companies across India.',
          work_culture_title: 'Patient Care Focus',
          work_culture_description: 'Healthcare roles prioritize empathy and responsibility.',
          category_id: 1
        },
        {
          sector: 'Education',
          description: 'Demand for teachers, online tutors, and education administrators continues to grow.',
          work_culture_title: 'Collaborative Environment',
          work_culture_description: 'Teachers collaborate with peers to develop innovative learning methods.',
          category_id: 1
        },
        {
          sector: 'Manufacturing',
          description: 'Roles in production management, quality control, and operations are in demand.',
          work_culture_title: 'Safety & Discipline',
          work_culture_description: 'Strong focus on discipline and safety procedures.',
          category_id: 1
        },
        {
          sector: 'E-Commerce',
          description: 'Rapid growth in digital marketing, logistics, and product management.',
          work_culture_title: 'Dynamic Environment',
          work_culture_description: 'Fast-paced, adaptive, and innovation-driven workplaces.',
          category_id: 1
        },
        {
          sector: 'Finance & Banking',
          description: 'Growing opportunities in accounting, insurance, and fintech sectors.',
          work_culture_title: 'Ethics & Accuracy',
          work_culture_description: 'Integrity and accuracy are the cornerstones of success.',
          category_id: 1
        },
        {
          sector: 'Tourism & Hospitality',
          description: 'Jobs in hotels, travel agencies, and tourism startups are rising again.',
          work_culture_title: 'Service-Oriented',
          work_culture_description: 'Emphasis on guest experience and professionalism.',
          category_id: 1
        },
        {
          sector: 'Startups & Entrepreneurship',
          description: 'Vibrant ecosystem with opportunities across technology, retail, and more.',
          work_culture_title: 'Agile & Flexible',
          work_culture_description: 'Focus on innovation, adaptability, and impact.',
          category_id: 1
        }
      ];

      for (const job of jobs) {
        await pool.query(
          `INSERT INTO jobs 
            (category_id, sector, description, work_culture_title, work_culture_description)
           VALUES (?, ?, ?, ?, ?)`,
          [
            job.category_id,
            job.sector,
            job.description,
            job.work_culture_title,
            job.work_culture_description
          ]
        );
      }

      console.log("✅ Default job data seeded successfully!");
    } else {
      console.log("ℹ️ Jobs already exist — skipping seeding.");
    }

    console.log("✅ Job schema initialized successfully!");
  } catch (err) {
    console.error("❌ Error initializing Job schema:", err);
    process.exit(1);
  }
}

if (require.main === module) {
  initJobSchema();
}

module.exports = initJobSchema;
