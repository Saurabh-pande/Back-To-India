// schema/adminquestionsSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initAdminQuestionsSchema() {
  try {
    const pool = await initDatabase();

    // Create table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_questions (
        question_id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        status ENUM('Published','Pending','Rejected') DEFAULT 'Pending',
        created_by INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ admin_questions table created successfully!');

    // Insert sample data with upsert
    const sampleQuestions = [
      ['How to apply for a job in India?', 'Jobs', 'Published', 1],
      ['What are the best schools in Delhi?', 'Education', 'Pending', 2],
      ['How to find housing in Mumbai?', 'Housing', 'Rejected', 1],
    ];

    for (let q of sampleQuestions) {
      await pool.query(`
        INSERT INTO admin_questions (title, category, status, created_by)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
          category = VALUES(category),
          status = VALUES(status),
          created_by = VALUES(created_by)
      `, q);
    }

    console.log('✅ Sample questions inserted/updated');
  } catch (err) {
    console.error('❌ Error creating admin_questions schema:', err);
  }
}

// Run initializer
initAdminQuestionsSchema();

module.exports = initAdminQuestionsSchema;
