// schema/feedbackSchema.js
const { initDatabase } = require('../db');

async function initFeedback() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create table if it doesn't exist, include 'rating' and 'accepted'
    await pool.query(`
      CREATE TABLE IF NOT EXISTS feedback (
        feedback_id INT AUTO_INCREMENT PRIMARY KEY,
        user_name VARCHAR(100) NOT NULL,
        user_email VARCHAR(100) NOT NULL,
        feedback_text TEXT NOT NULL,
        rating INT DEFAULT 0,
        accepted TINYINT(1) DEFAULT 0,
        feedback_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 2️⃣ Ensure 'rating' column exists (for old tables)
    const [ratingColumn] = await pool.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'feedback' AND COLUMN_NAME = 'rating'
    `);
    if (ratingColumn.length === 0) {
      await pool.query(`ALTER TABLE feedback ADD COLUMN rating INT DEFAULT 0`);
    }

    // 3️⃣ Ensure 'accepted' column exists (for old tables)
    const [acceptedColumn] = await pool.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'feedback' AND COLUMN_NAME = 'accepted'
    `);
    if (acceptedColumn.length === 0) {
      await pool.query(`ALTER TABLE feedback ADD COLUMN accepted TINYINT(1) DEFAULT 0`);
    }

    console.log('✅ Feedback table is ready');

    // 4️⃣ Insert sample feedbacks with upsert logic
    const feedbacks = [
      ['Ramesh Kumar', 'ramesh@example.com', 'Great platform, really helpful!', '2025-08-05'],
      ['Priya Singh', 'priya@example.com', 'Need more info on tax rules.', '2025-08-04'],
      ['Amit Patel', 'amit@example.com', 'Could improve UI responsiveness.', '2025-08-02']
    ];

    for (let fb of feedbacks) {
      const [existing] = await pool.query(
        `SELECT * FROM feedback WHERE user_email = ?`,
        [fb[1]] // check by user_email
      );

      if (existing.length === 0) {
        await pool.query(
          `INSERT INTO feedback (user_name, user_email, feedback_text, feedback_date, accepted) VALUES (?, ?, ?, ?, 0)`,
          fb
        );
      }
    }

    console.log('✅ Sample feedback inserted/updated');
  } catch (err) {
    console.error('❌ Error creating Feedback schema:', err);
  }
}

// Initialize feedback table when this file is required
initFeedback();

module.exports = initFeedback;
