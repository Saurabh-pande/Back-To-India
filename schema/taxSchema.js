const { initDatabase } = require('../db'); // async DB initializer

async function initTaxSchema() {
  try {
    const pool = await initDatabase();

    // Create unified tax table without tip columns
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tax (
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
    await pool.query('DELETE FROM tax');

    // Seed data without tip columns
    const taxData = [
      ['Income Tax', 'Introduction to income tax rates and slabs.', 'Compliance Culture', 'Follow Indian income tax laws and maintain proper documentation.'],
      ['Property Tax', 'Steps to file property tax and exemptions.', 'Property Compliance', 'Maintain records of property ownership and bills.'],
      ['Goods & Services Tax', 'Overview of GST and compliance.', 'Business Compliance', 'Follow GST regulations for businesses and invoices.'],
      ['Capital Gains Tax', 'Explanation of capital gains tax for assets.', 'Investment Culture', 'Understand asset classification and applicable rates.'],
      ['Tax Deductions', 'List of common deductions to reduce taxable income.', 'Financial Planning', 'Maintain receipts and documents for claims.'],
      ['Tax Credits', 'Details of available tax credits for individuals.', 'Financial Awareness', 'Understand applicable credit limits and rules.'],
      ['Filing Tips', 'Best practices for filing taxes accurately and on time.', 'Compliance Efficiency', 'Use government portals and approved tools.'],
      ['Other Tax', 'Information on other miscellaneous taxes in India.', 'Regulatory Culture', 'Stay updated with amendments and notifications.'],
      ['Direct Taxes', 'Taxes levied directly on income, profits, and capital gains such as Income Tax and Corporate Tax.', 'Compliance Awareness', 'Follow all legal requirements and maintain records.'],
      ['Indirect Taxes', 'Taxes levied on goods and services such as GST, excise duty, and customs duty.', 'Business Compliance', 'Maintain invoices and proper records.']
    ];

    for (let row of taxData) {
      await pool.query(
        `INSERT INTO tax 
         (sector, description, work_culture_title, work_culture_description)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           description = VALUES(description),
           work_culture_title = VALUES(work_culture_title),
           work_culture_description = VALUES(work_culture_description)`
        , row
      );
    }

    console.log("✅ Tax schema created and seeded successfully!");
  } catch (err) {
    console.error("❌ Error initializing Tax schema:", err);
  }
}

// Run initializer
initTaxSchema();

module.exports = initTaxSchema;
