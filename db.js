// db.js
const mysql = require('mysql2/promise');

let pool;

/**
 * Initialize and manage a MySQL connection pool.
 * Ensures single shared pool instance and graceful recovery on failure.
 */
async function initDatabase() {
  if (!pool) {
    try {
      // Temporary connection (to create DB if needed)
      const tempPool = mysql.createPool({
        host: '127.0.0.1',
        user: 'root',
        password: '',
        port: 3306, // Using your current MySQL port
        waitForConnections: true,
        connectionLimit: 5,
        queueLimit: 0,
        connectTimeout: 10000
      });

      // ✅ Create DB if not exists
      await tempPool.query(`CREATE DATABASE IF NOT EXISTS officebackend`);
      console.log('🆕 Database checked/created: officebackend');

      // Close temporary pool
      await tempPool.end();

      // Permanent pool (connect to officebackend DB)
      pool = mysql.createPool({
        host: '127.0.0.1',
        user: 'root',
        password: '',
        database: 'officebackend',
        port: 3306,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        multipleStatements: true,
        connectTimeout: 10000
      });

      await pool.query('SELECT 1');
      console.log('✅ MySQL connection successful');

      // Setup auto-reconnect
      handleDisconnect();

    } catch (err) {
      console.error('❌ Database connection failed:', err.message);
      console.error('🔍 Stack trace:', err.stack);
      throw err;
    }
  }

  return pool;
}

/**
 * Gracefully handle lost connections
 */
function handleDisconnect() {
  pool.on('error', async (err) => {
    console.error('⚠️ MySQL error:', err.code);

    if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.fatal) {
      console.log('🔁 Reconnecting to MySQL...');
      pool = null;
      try {
        await initDatabase();
        console.log('✅ Reconnected successfully');
      } catch (e) {
        console.error('❌ Reconnection failed:', e.message);
      }
    }
  });
}

// Auto initialize DB on startup
(async () => {
  try {
    await initDatabase();
  } catch (err) {
    console.error('🚫 MySQL initialization failed:', err.message);
  }
})();

module.exports = { initDatabase };
