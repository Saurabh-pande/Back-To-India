const { initDatabase } = require('../db'); // async DB initializer

// Middleware to fetch all categories
async function fetchCategories(req, res, next) {
  try {
    // Get a valid MySQL pool/connection
    const pool = await initDatabase();

    const [rows] = await pool.query(`
      SELECT c.id, c.title, c.link_url, i.filename AS img_filename
      FROM categories c
      LEFT JOIN images i ON c.img_id = i.id
      ORDER BY c.id ASC
    `);

    // Add img_url and make categories available to all EJS templates
    res.locals.categories = rows.map(cat => ({
      ...cat,
      img_url: cat.img_filename ? `/images/${cat.img_filename}` : '/images/default.png'
    }));

    next();
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.locals.categories = []; // fallback
    next();
  }
}

module.exports = fetchCategories;
