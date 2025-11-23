// schema/usersSchema.js
const { initDatabase } = require('../db'); // get the async function

async function initUsersTable() {
  try {
    // Get the pool after DB is ready
    const pool = await initDatabase();

    // 1️⃣ Create users table if it doesn't exist (with new fields)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        fullName VARCHAR(255) DEFAULT NULL,
        dob DATE DEFAULT NULL,
        phone VARCHAR(20) DEFAULT NULL,
        location VARCHAR(255) DEFAULT NULL,
        gender ENUM('Male','Female','Other') DEFAULT NULL,
        status ENUM('Active','Inactive','Blocked') DEFAULT 'Active',
        profile_pic VARCHAR(255) DEFAULT NULL,
        bio TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table is ready');

    // 2️⃣ Add missing columns if table existed from older version
    const columnsToCheck = [
      { name: 'username', type: 'VARCHAR(255) UNIQUE' },
      { name: 'status', type: "ENUM('Active','Inactive','Blocked') DEFAULT 'Active'" },
      { name: 'profile_pic', type: 'VARCHAR(255) DEFAULT NULL' },
      { name: 'bio', type: 'TEXT DEFAULT NULL' },
      { name: 'fullName', type: 'VARCHAR(255) DEFAULT NULL' },
      { name: 'dob', type: 'DATE DEFAULT NULL' },
      { name: 'phone', type: 'VARCHAR(20) DEFAULT NULL' },
      { name: 'location', type: 'VARCHAR(255) DEFAULT NULL' },
      { name: 'gender', type: "ENUM('Male','Female','Other') DEFAULT NULL" }
    ];

    for (let col of columnsToCheck) {
      const [result] = await pool.query(`SHOW COLUMNS FROM users LIKE '${col.name}'`);
      if (result.length === 0) {
        await pool.query(`ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`);
        console.log(`✅ ${col.name} column added to users table`);
      }
    }

  } catch (err) {
    console.error('❌ Error initializing users table:', err);
  }
}

// Run initialization
initUsersTable();

module.exports = initUsersTable;
