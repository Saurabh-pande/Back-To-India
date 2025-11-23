const express = require("express");
const router = express.Router();
const { initDatabase } = require("../db");
const { isLoggedIn } = require("../middleware/auth");

router.get("/tax", isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // 1️⃣ Fetch Tax category info
    const [categoryRows] = await pool.query(
      `SELECT id, title, link_url
       FROM categories
       WHERE title LIKE '%tax%' OR title LIKE '%Tax%'
       LIMIT 1`
    );

    if (!categoryRows.length) {
      return res.status(404).send("Tax category not found");
    }

    const categoryId = categoryRows[0].id;

    // 2️⃣ Fetch all tax data (removed tip columns)
    const [taxRows] = await pool.query(
      `SELECT id, sector AS title, description, 
              work_culture_title, work_culture_description
       FROM tax
       ORDER BY id ASC`
    );

    // 3️⃣ Map tax data to services (Top Tax Sectors)
    const services = taxRows.map(t => ({
      icon: 'fa-solid fa-money-bill',
      title: t.title,
      description: t.description
    }));

    // 4️⃣ Map work culture insights
    const workCulture = taxRows.map(t => ({
      icon: 'fa-solid fa-people-group',
      title: t.work_culture_title || 'Work Culture',
      description: t.work_culture_description || '',
      colClass: 'col-md-4'
    }));

    // 5️⃣ Fetch Tax-related questions
    const [questionsRows] = await pool.query(
      `SELECT q.id, q.title, q.description, q.view_count, q.answer_count,
              u.username, u.profile_pic
       FROM questions q
       LEFT JOIN users u ON q.user_email = u.email
       WHERE q.category = ?
       ORDER BY q.created_at DESC`,
      [categoryId]
    );

    const questions = questionsRows.map(q => ({
      id: q.id,
      title: q.title,
      description: q.description,
      view_count: q.view_count || 0,
      answer_count: q.answer_count || 0,
      username: q.username || 'Anonymous',
      profile_pic: q.profile_pic || '/images/default-avatar.png'
    }));

    // 6️⃣ Prepare Tax category data for EJS
    const category = {
      id: categoryId,
      name: categoryRows[0].title,
      description: "Understand Indian tax laws, filing processes, and benefits for individuals and businesses.",
      title: "Taxation in India: Insights & Guidance",
      lead: "Explore Income Tax, GST, Capital Gains, and other tax provisions with expert guidance.",
      details: "India’s taxation system covers direct, indirect taxes, deductions, credits, and filing best practices.",
      highlight: {
        icon: 'fa-solid fa-money-check',
        text: 'From Income Tax to GST, understand the rules and make informed financial decisions.'
      },
      servicesTitle: "Top Tax Sectors",
      servicesSectionClass: "top-tax-section",
      services,
      typesTitle: "Compliance Culture",
      types: workCulture,
      questionsContainerId: 'taxQuestionsContainer',
      paginationId: 'taxPaginationControls'
    };

    // 7️⃣ Render Tax EJS page
    res.render('tax', { category, questions });

  } catch (err) {
    console.error("❌ Error fetching tax data:", err);
    res.status(500).send("Database Error");
  }
});

module.exports = router;
