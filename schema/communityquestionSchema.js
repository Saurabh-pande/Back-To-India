// schema/communityQuestionsSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initCommunityQuestionsSchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS community_questions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        question TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 2️⃣ Insert sample data if table is empty
    const [rows] = await pool.query(`SELECT COUNT(*) AS count FROM community_questions`);
    if (rows[0].count === 0) {
      const sampleQuestions = [
        ["Rina Sharma", "rina@example.com", "How can I find reliable job opportunities in Bangalore?"],
        ["Sameer Verma", "sameer@example.com", "Any tips for starting a small business after returning to India?"],
        ["Priya Mehta", "priya@example.com", "Which schools in Delhi have good admission policies for returning families?"],
        ["Anil Kapoor", "anil@example.com", "How do I navigate healthcare career transitions in India?"]
      ];

      for (const q of sampleQuestions) {
        await pool.query(
          `INSERT INTO community_questions (name, email, question) VALUES (?, ?, ?)`,
          q
        );
      }
      console.log("🌱 Sample community questions inserted successfully!");
    } else {
      console.log("ℹ️ community_questions table already has data, skipping seed insert.");
    }

    console.log("✅ Community Questions schema created successfully!");
  } catch (err) {
    console.error("❌ Error initializing community_questions schema:", err);
  }
}

initCommunityQuestionsSchema();

module.exports = initCommunityQuestionsSchema;
