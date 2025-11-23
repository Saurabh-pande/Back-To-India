const { initDatabase } = require('../db'); // async DB initializer

async function initPrivacyPolicySchema() {
  try {
    const pool = await initDatabase();

    // ✅ Create privacy_policy table to store content
    await pool.query(`
      CREATE TABLE IF NOT EXISTS privacy_policy (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        category ENUM(
          'Effective Date',
          'Introduction',
          'Information We Collect',
          'How We Use Your Data',
          'Sharing Your Information',
          'Cookies',
          'Data Security',
          'Your Rights',
          'Contact Us'
        ) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_category (category)
      )
    `);

    // ✅ Insert default Privacy Policy if table is empty
    const [count] = await pool.query(`SELECT COUNT(*) AS count FROM privacy_policy`);
    if (count[0].count === 0) {
      const defaultPolicy = [
        ['Effective Date', 'These Privacy Policy terms are effective from September 21, 2025.', 'Effective Date'],
        ['Introduction', 'We respect your privacy and are committed to protecting your personal information.', 'Introduction'],
        ['Information We Collect', 'We may collect information such as your name, email, device data, and usage patterns.', 'Information We Collect'],
        ['How We Use Your Data', 'Your data helps us improve user experience, respond to queries, and enhance website performance.', 'How We Use Your Data'],
        ['Sharing Your Information', 'We do not sell your information. We may share data with trusted partners under strict confidentiality agreements.', 'Sharing Your Information'],
        ['Cookies', 'We use cookies to personalize your experience. You can modify your browser settings to disable cookies.', 'Cookies'],
        ['Data Security', 'We implement industry-standard security measures to protect your information from unauthorized access or misuse.', 'Data Security'],
        ['Your Rights', 'You may request access, corrections, or deletion of your data by contacting us.', 'Your Rights'],
        ['Contact Us', 'If you have any questions regarding this policy, email us at privacy@backtoindia.in', 'Contact Us']
      ];

      for (const [title, content, category] of defaultPolicy) {
        await pool.query(
          `INSERT INTO privacy_policy (title, content, category) VALUES (?, ?, ?)`,
          [title, content, category]
        );
      }

      console.log("✅ Default Privacy Policy inserted successfully!");
    } else {
      console.log("ℹ️ Privacy Policy table already has content, skipping insert.");
    }

    console.log("✅ Privacy Policy schema created successfully!");
  } catch (err) {
    console.error("❌ Error initializing Privacy Policy schema:", err);
  }
}

// Initialize schema
initPrivacyPolicySchema();

module.exports = initPrivacyPolicySchema;
