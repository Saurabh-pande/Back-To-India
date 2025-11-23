// schema/helpcenterSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initHelpCenterSchema() {
  try {
    const pool = await initDatabase();

    // Drop tables if they exist
    await pool.query(`DROP TABLE IF EXISTS helpcenter_faqs`);
    await pool.query(`DROP TABLE IF EXISTS helpcenter_support`);

    // Create FAQs table
    await pool.query(`
      CREATE TABLE helpcenter_faqs (
        faq_id INT AUTO_INCREMENT PRIMARY KEY,
        question VARCHAR(255) NOT NULL,
        answer TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create Support table
    await pool.query(`
      CREATE TABLE helpcenter_support (
        support_id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(150) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Insert seed FAQs
    const faqs = [
      ['📦 How do I ship my belongings to India?', 'We recommend coordinating with reliable movers and preparing all customs documents ahead of time.'],
      ['🛂 What visa documents are required to return?', 'Ensure your passport, OCI cards, and other ID proofs are valid and up-to-date before traveling.'],
      ['🏥 How can I find good healthcare in India?', 'Research hospitals in your destination city and carry all relevant health records.'],
      ['🏠 How to arrange housing after return?', 'Start looking for rentals or purchases early and set up utilities before you arrive.']
    ];

    for (let f of faqs) {
      await pool.query(
        `INSERT INTO helpcenter_faqs (question, answer)
         VALUES (?, ?) ON DUPLICATE KEY UPDATE answer=VALUES(answer)`,
        f
      );
    }

    // Insert Support Info
    await pool.query(
      `INSERT INTO helpcenter_support (email, phone)
       VALUES (?, ?) ON DUPLICATE KEY UPDATE phone=VALUES(phone)`,
      ['support@backtoindia.in', '+91 12345 67890']
    );

    console.log("✅ Help Center schema created successfully!");
  } catch (err) {
    console.error("❌ Error creating Help Center schema:", err);
  }
}

initHelpCenterSchema();

module.exports = initHelpCenterSchema;
