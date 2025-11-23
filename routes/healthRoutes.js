// routes/healthRoutes.js
const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isLoggedIn } = require('../middleware/auth');

router.get('/health', isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // 1️⃣ Fetch Healthcare category info
    const [categoryRows] = await pool.query(
      `SELECT id, title, link_url 
       FROM categories 
       WHERE title LIKE '%health%' OR title LIKE '%Health%' 
       LIMIT 1`
    );

    if (!categoryRows.length) {
      return res.status(404).send("Healthcare category not found");
    }

    const categoryId = categoryRows[0].id;

    // 2️⃣ Fetch all healthcare data (removed tip columns)
    const [healthcareRows] = await pool.query(
      `SELECT id, sector AS title, description, 
              work_culture_title, work_culture_description
       FROM healthcare
       ORDER BY id ASC`
    );

    // 3️⃣ Map healthcare data to services (Top Healthcare Sectors)
    const services = healthcareRows.map(h => ({
      icon: 'fa-solid fa-hospital',
      title: h.title,
      description: h.description
    }));

    // 4️⃣ Map healthcare work culture insights
    const workCulture = healthcareRows.map(h => ({
      icon: 'fa-solid fa-people-group',
      title: h.work_culture_title || 'Work Culture',
      description: h.work_culture_description || '',
      colClass: 'col-md-4'
    }));

    // 5️⃣ Fetch Healthcare-related questions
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

    // 6️⃣ Prepare Healthcare category data for EJS
    const category = {
      id: categoryId,
      name: categoryRows[0].title,
      description: "Explore India's healthcare system, hospitals, and health insurance options.",
      title: "Healthcare in India: Insights & Opportunities",
      lead: "Discover hospitals, clinics, and digital health solutions as you plan your move to India.",
      details: "India’s healthcare spans world-class hospitals, government clinics, and growing telemedicine services.",
      highlight: {
        icon: 'fa-solid fa-heart-pulse',
        text: 'Cities like Delhi, Mumbai, and Bengaluru lead with top hospitals and medical research facilities.'
      },
      servicesTitle: "Top Healthcare Sectors",
      servicesSectionClass: "top-health-section",
      services,
      typesTitle: "Healthcare Work Culture",
      types: workCulture,
      questionsContainerId: 'healthQuestionsContainer',
      paginationId: 'healthPaginationControls'
    };

    // 7️⃣ Render healthcare EJS page
    res.render('health', { category, questions });

  } catch (err) {
    console.error("❌ Error fetching healthcare data:", err);
    res.status(500).send("Database Error");
  }
});

module.exports = router;
