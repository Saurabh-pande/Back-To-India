// schema/loginHelpCenterSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initLoginHelpCenterSchema() {
  try {
    const pool = await initDatabase();

    // 1️⃣ Create login_helpcenter table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS login_helpcenter (
        help_id INT AUTO_INCREMENT PRIMARY KEY,
        category VARCHAR(100) NOT NULL,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_category_question (category(100), question(255))
      )
    `);

    // 2️⃣ Insert sample FAQs
    const faqs = [
      ['Account Issues', 'I forgot my password', 'Click on Forget Password link to reset your password.'],
      ['Account Issues', 'How do I create an account?', 'Go to Sign Up page and fill in your details.'],
      ['Account Issues', 'I can’t log in to my account', 'Check your email and password, or reset your password if needed.'],
      ['Payments', 'Do I need to pay to use Back To India?', 'No, basic features are free. Premium features may require payment.'],
      ['Payments', 'What payment methods are supported?', 'Currently we accept credit/debit cards and UPI.']
    ];

    for (let f of faqs) {
      await pool.query(
        `INSERT INTO login_helpcenter (category, question, answer)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE answer = VALUES(answer)`,
        f
      );
    }

    console.log("✅ Login Help Center schema created and seeded successfully!");
  } catch (err) {
    console.error("❌ Error initializing Login Help Center schema:", err);
  }
}

initLoginHelpCenterSchema();

module.exports = initLoginHelpCenterSchema;
