const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ---------------------------
// GET: Map Page
// ---------------------------
router.get("/map", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // ✅ Fetch all locations from the database
    const [locations] = await pool.query(`
      SELECT name, address, city, state, country, latitude, longitude, description
      FROM map_locations
      ORDER BY name ASC
    `);

    // Fetch map-related questions with categories (example: Hills)
    const [questions] = await pool.query(`
      SELECT q.id, q.title, q.description, q.view_count, q.created_at,
             u.username, u.profile_pic,
             c.title AS category_title
      FROM questions q
      LEFT JOIN users u ON q.user_email = u.email
      LEFT JOIN categories c ON q.category = c.id
      WHERE c.title = 'Hills' AND q.status = 'Published'
      ORDER BY q.created_at DESC
      LIMIT 100
    `);

    res.render("map", {
      username: req.session.user?.username || null,
      locations,  // ✅ now fetched from DB
      questions,
    });

  } catch (err) {
    console.error("❌ Error loading Map page:", err);
    res.status(500).send("Internal Server Error");
  }
});

module.exports = router;
