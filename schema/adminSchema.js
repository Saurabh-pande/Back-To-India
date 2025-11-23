// schema/adminSchema.js
const { initDatabase } = require('../db');
const bcrypt = require('bcrypt');

async function initAdminSchema() {
  try {
    const pool = await initDatabase();

    // ============================
    // ✅ Create admin table if missing
    // ============================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin (
        admin_id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        full_name VARCHAR(255) DEFAULT 'Admin',
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20),
        role ENUM('Administrator','Moderator','Editor') DEFAULT 'Administrator',
        password VARCHAR(255) NOT NULL,
        profile_photo VARCHAR(255) DEFAULT '/images/admin-avatar.png',
        last_login TIMESTAMP NULL,
        status ENUM('Active', 'Inactive', 'Suspended') DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ Admin table is ready");

    // ============================
    // ✅ Check for missing columns safely (case-insensitive)
    // ============================
    const columnsToCheck = [
      { name: 'full_name', type: "VARCHAR(255) DEFAULT 'Admin'" },
      { name: 'phone', type: 'VARCHAR(20) DEFAULT NULL' },
      { name: 'role', type: "ENUM('Administrator','Moderator','Editor') DEFAULT 'Administrator'" },
      { name: 'profile_photo', type: "VARCHAR(255) DEFAULT '/images/admin-avatar.png'" },
      { name: 'last_login', type: 'TIMESTAMP NULL DEFAULT NULL' },
      { name: 'status', type: "ENUM('Active','Inactive','Suspended') DEFAULT 'Active'" }
    ];

    for (const col of columnsToCheck) {
      const [result] = await pool.query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'admin' 
          AND LOWER(COLUMN_NAME) = LOWER(?)
      `, [col.name]);

      if (result.length === 0) {
        await pool.query(`ALTER TABLE admin ADD COLUMN ${col.name} ${col.type}`);
        console.log(`✅ Added missing column '${col.name}' to admin table`);
      }
    }

    // ============================
    // ✅ Create admin_activity table
    // ============================
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_activity (
        id INT AUTO_INCREMENT PRIMARY KEY,
        admin_id INT NOT NULL,
        action VARCHAR(255) NOT NULL,
        details TEXT,
        ip_address VARCHAR(45),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (admin_id) REFERENCES admin(admin_id) ON DELETE CASCADE
      )
    `);
    console.log("✅ Admin Activity table is ready");

    // ============================
    // ✅ Insert or update default admin
    // ============================
    const defaultPassword = await bcrypt.hash('admin123', 10);
    await pool.query(`
      INSERT INTO admin (admin_id, username, full_name, email, password, role, status)
      VALUES (1, 'superadmin', 'Super Admin', 'admin@example.com', ?, 'Administrator', 'Active')
      ON DUPLICATE KEY UPDATE
        username = VALUES(username),
        full_name = VALUES(full_name),
        email = VALUES(email),
        password = VALUES(password)
    `, [defaultPassword]);

    console.log("✅ Default admin inserted/updated successfully");
  } catch (err) {
    console.error("❌ Error creating admin schema:", err);
  }
}

initAdminSchema();
module.exports = initAdminSchema;
