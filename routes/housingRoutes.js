const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isLoggedIn } = require('../middleware/auth');

router.get('/housing', isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    // 1️⃣ Fetch housing category info
    const [categoryRows] = await pool.query(
      `SELECT id, title, link_url 
       FROM categories 
       WHERE title LIKE '%housing%' OR title LIKE '%Housing%' 
       LIMIT 1`
    );

    if (!categoryRows.length) {
      return res.status(404).send("Housing category not found");
    }

    const categoryId = categoryRows[0].id;

    // 2️⃣ Fetch all housing data from housing table (without tip fields)
    const [housingRows] = await pool.query(
      `SELECT id, sector AS title, description, work_culture_title, work_culture_description
       FROM housing
       ORDER BY id ASC`
    );

    // 3️⃣ Map housing data to services (Popular Housing Types)
    const services = housingRows.map(h => ({
      icon: 'fa-solid fa-building',
      title: h.title,
      description: h.description
    }));

    // 4️⃣ Map work culture (no tips section)
    const workCulture = housingRows.map(h => ({
      icon: 'fa-solid fa-people-group',
      title: h.work_culture_title || 'Work Culture',
      description: h.work_culture_description || '',
      colClass: 'col-md-4'
    }));

    // 5️⃣ Fetch housing-related questions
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

    // 6️⃣ Render the housing template
    const category = {
      id: categoryId,
      name: categoryRows[0].title,
      description: "Find apartments, rental tips, and buying guides to help you settle comfortably.",
      title: "Housing in India: Options & Insights",
      lead: "Explore rental apartments, villas, and buying options across India’s cities.",
      details: "Understand rental trends, housing rules, and neighborhood options to make informed choices.",
      highlight: {
        icon: 'fa-solid fa-house',
        text: 'Cities like Bengaluru, Pune, Hyderabad, and Chennai offer diverse housing with modern amenities.'
      },
      servicesTitle: "Popular Housing Types",
      servicesSectionClass: "top-housing-section",
      services,
      typesTitle: "Work Culture Insights",
      types: workCulture,
      questionsContainerId: 'housingQuestionsContainer',
      paginationId: 'housingPaginationControls'
    };

    res.render('housing', { category, questions });

  } catch (err) {
    console.error("❌ Error fetching housing data:", err);
    res.status(500).send("Database Error");
  }
});

module.exports = router;
