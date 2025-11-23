// schema/termServiceSchema.js
const { initDatabase } = require('../db'); // async DB initializer

async function initTermServiceSchema() {
  try {
    const pool = await initDatabase();

    // Create termservice table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS termservice (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        category ENUM(
          'Effective Date',
          'Acceptance of Terms',
          'Changes to Terms',
          'User Responsibilities',
          'Intellectual Property',
          'Limitation of Liability',
          'Termination',
          'Contact Us'
        ) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_category (category)
      )
    `);

    // Default terms data
    const defaultTerms = [
      ['Effective Date', 'These Terms are effective from September 20, 2025.', 'Effective Date'],
      ['Acceptance of Terms', 'By using our services, you agree to comply with these Terms of Service.', 'Acceptance of Terms'],
      ['Changes to Terms', 'We may update these Terms periodically. Continued use constitutes acceptance of changes.', 'Changes to Terms'],
      ['User Responsibilities', 'Users must provide accurate information and not engage in prohibited activities.', 'User Responsibilities'],
      ['Intellectual Property', 'All content and materials are protected under intellectual property laws.', 'Intellectual Property'],
      ['Limitation of Liability', 'We are not liable for indirect, incidental, or consequential damages arising from the use of our services.', 'Limitation of Liability'],
      ['Termination', 'We may suspend or terminate accounts for violations of the Terms.', 'Termination'],
      ['Contact Us', 'For questions regarding these Terms, please reach out to support@backtoindia.com.', 'Contact Us']
    ];

    // Insert default terms if table is empty
    const [count] = await pool.query(`SELECT COUNT(*) AS count FROM termservice`);
    if (count[0].count === 0) {
      for (const [title, content, category] of defaultTerms) {
        await pool.query(
          `INSERT INTO termservice (title, content, category) VALUES (?, ?, ?)`,
          [title, content, category]
        );
      }
      console.log("✅ Default Termservice entries inserted successfully!");
    } else {
      console.log("ℹ️ Termservice table already has data, skipping seed insert.");
    }

    console.log("✅ Termservice schema created successfully!");
  } catch (err) {
    console.error("❌ Error initializing Termservice schema:", err);
  }
}

initTermServiceSchema();

module.exports = initTermServiceSchema;
