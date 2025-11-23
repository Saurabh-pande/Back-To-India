// schema/adminmanageSchema.js
const { initDatabase } = require('../db'); // use async DB initializer

async function initAdminUsersSchema() {
  try {
    const pool = await initDatabase();

    // Create admin_users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_users (
        user_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('Admin', 'User') DEFAULT 'Admin',
        status ENUM('Active','Inactive','Blocked') DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ admin_users table created successfully!');

    // Create blocked_users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS blocked_users (
        block_id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        reason VARCHAR(255) DEFAULT NULL,
        blocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES admin_users(user_id) ON DELETE CASCADE
      )
    `);
    console.log('✅ blocked_users table created successfully!');

  } catch (err) {
    console.error('❌ Error creating admin users schema:', err);
  }
}

// Run initializer
initAdminUsersSchema();

module.exports = initAdminUsersSchema;
