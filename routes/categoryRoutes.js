const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

// ==================================================
// 🧩 Helper: Fetch all categories with image URLs
// ==================================================
async function fetchCategories(pool) {
  const [rows] = await pool.query(`
    SELECT c.id, c.title, c.link_url, i.filename AS img_filename
    FROM categories c
    LEFT JOIN images i ON c.img_id = i.id
    ORDER BY c.id ASC
  `);

  return rows.map(cat => ({
    ...cat,
    // 👇 Visible link will use category title (slug-style)
    visible_link: `/${cat.title.toLowerCase().replace(/\s+/g, "-")}`,
    img_url: cat.img_filename ? `/images/${cat.img_filename}` : "/images/default.png",
  }));
}

// ==================================================
// 🏷️ GET Categories Page
// ==================================================
router.get("/", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();
    const categories = await fetchCategories(pool);

    // 🧠 Fetch published questions with category names
    const [questions] = await pool.query(`
      SELECT q.id, q.title, q.category AS category_id, c.title AS category_name, q.view_count,
             (SELECT COUNT(*) FROM answers a WHERE a.question_id = q.id) AS answer_count
      FROM questions q
      LEFT JOIN categories c ON q.category = c.id
      WHERE q.status = 'Published'
      ORDER BY q.created_at DESC
    `);

    // 🧠 Fetch latest 10 feedbacks
    const [feedbacks] = await pool.query(`
      SELECT f.feedback_id, f.feedback_text, f.rating, u.username AS user_name, u.email AS user_email
      FROM feedback f
      LEFT JOIN users u ON f.feedback_id = u.id
      ORDER BY f.created_at DESC
      LIMIT 10
    `);

    // 🧠 Fetch additional info (safe)
    const fetchTableSafe = async (tableName) => {
      try {
        const [rows] = await pool.query(`SELECT * FROM ${tableName}`);
        return rows;
      } catch {
        return [];
      }
    };

    const whyExplore = await fetchTableSafe("category_additional_info");
    const socialLinks = await fetchTableSafe("social_links");
    const supportLinks = await fetchTableSafe("support_links");
    const visitInfo = await fetchTableSafe("visit_info");

    // 🖥️ Render the categories page
    res.render("categories", {
      username: req.session?.userUsername || null,
      categories,
      questions,
      feedbacks,
      whyExplore,
      socialLinks,
      supportLinks,
      visitInfo,
    });

  } catch (err) {
    console.error("❌ Error fetching categories page data:", err);
    res.status(500).send("Server Error");
  }
});

// ==================================================
// 📊 JSON API for Live Stats
// ==================================================
router.get("/json", async (req, res) => {
  try {
    const pool = await initDatabase();
    const categories = await fetchCategories(pool);

    const [questions] = await pool.query(`
      SELECT q.id, q.category AS category_id, c.title AS category_name, q.view_count,
             (SELECT COUNT(*) FROM answers a WHERE a.question_id = q.id) AS answer_count
      FROM questions q
      LEFT JOIN categories c ON q.category = c.id
      WHERE q.status = 'Published'
    `);

    const categoriesWithStats = categories.map(cat => {
      const catQuestions = questions.filter(q => q.category_id === cat.id);
      return {
        ...cat,
        question_count: catQuestions.length,
        total_views: catQuestions.reduce((sum, q) => sum + (q.view_count || 0), 0),
        total_answers: catQuestions.reduce((sum, q) => sum + (q.answer_count || 0), 0),
      };
    });

    res.json(categoriesWithStats);

  } catch (err) {
    console.error("❌ Error fetching categories JSON:", err);
    res.status(500).json({ error: "Server Error" });
  }
});

module.exports = router;
