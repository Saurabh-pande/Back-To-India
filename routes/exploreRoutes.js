const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db"); // async DB initializer
const { isLoggedIn } = require("../middleware/auth");

// Helper: Fetch categories with images
async function fetchCategories(pool) {
  try {
    const [rows] = await pool.query(`
      SELECT c.id, c.title, c.link_url, i.filename AS img_filename
      FROM categories c
      LEFT JOIN images i ON c.img_id = i.id
      ORDER BY c.id ASC
    `);

    return rows.map(cat => ({
      ...cat,
      img_url: cat.img_filename ? `/images/${cat.img_filename}` : '/images/default.png'
    }));
  } catch (err) {
    console.error("❌ Error fetching explore categories:", err);
    return [];
  }
}

// ============================
// GET Explore Page
// ============================
router.get("/explore", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const categories = await fetchCategories(pool);

    res.render("explore", {
      username: req.session.userUsername || null,
      categories
    });
  } catch (err) {
    console.error("❌ Error rendering explore page:", err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
