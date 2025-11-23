const mysql = require('mysql2/promise');

async function checkData() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',        // your MySQL username
    password: '',        // leave empty if no password
    database: 'officebackend'  // your database name
  });

  try {
    const [rows, fields] = await connection.execute('SELECT * FROM cms'); // replace with your table name
    console.log('Data in table:', rows);

    if (rows.length === 0) {
      console.log('No data found in the table.');
    } else {
      console.log(`Total rows: ${rows.length}`);
    }
  } catch (err) {
    console.error('Error fetching data:', err);
  } finally {
    await connection.end();
  }
}

checkData();
