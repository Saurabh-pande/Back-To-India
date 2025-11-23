const express = require('express');
const router = express.Router();
const { initDatabase } = require('../db');
const { isLoggedIn } = require('../middleware/auth');

router.get('/hills', isLoggedIn, async (req, res) => {
  try {
    const pool = await initDatabase();

    const [categoryRows] = await pool.query(
      `SELECT id, title, link_url 
       FROM categories 
       WHERE title LIKE '%hills%' OR title LIKE '%Hills%' 
       LIMIT 1`
    );

    if (!categoryRows.length) {
      return res.status(404).send("Hills category not found");
    }

    const categoryId = categoryRows[0].id;

    const [hillsRows] = await pool.query(
      `SELECT id, sector AS title, description, 
              work_culture_title, work_culture_description
       FROM hills
       ORDER BY id ASC`
    );

    const services = hillsRows.map(h => ({
      icon: 'fa-solid fa-mountain-sun',
      title: h.title,
      description: h.description
    }));

    const workCulture = hillsRows.map(h => ({
      icon: 'fa-solid fa-people-group',
      title: h.work_culture_title || 'Local Culture',
      description: h.work_culture_description || '',
      colClass: 'col-md-4'
    }));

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

    const category = {
      id: categoryId,
      name: categoryRows[0].title,
      description: "Discover India's most beautiful hill stations and mountain getaways.",
      title: "Hills & Mountain Destinations in India",
      lead: "Explore serene hills, misty valleys, and peaceful retreats for a rejuvenating experience.",
      details: "India’s hill stations offer breathtaking landscapes, rich cultures, and perfect getaways from city life.",
      highlight: {
        icon: 'fa-solid fa-tree',
        text: 'From Shimla to Munnar, explore India’s most scenic mountain destinations.'
      },
      servicesTitle: "Popular Hill Destinations",
      servicesSectionClass: "top-hills-section",
      services,
      typesTitle: "Local Culture & Work Insights",
      types: workCulture,
      questionsContainerId: 'hillsQuestionsContainer',
      paginationId: 'hillsPaginationControls'
    };

    res.render('hills', { category, questions });

  } catch (err) {
    console.error("❌ Error fetching hills data:", err);
    res.status(500).send("Database Error");
  }
});

module.exports = router;
